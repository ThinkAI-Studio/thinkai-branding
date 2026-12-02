import type {
  TaiHarnessConfig,
  TaiKnowledgeDocument,
  TaiLanguage,
  TaiMessage,
} from "./types";

const TRANSIENT_STATUSES = new Set([429, 502, 503, 504]);

async function fetchWithTransientRetry(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timer);
      if (res.ok || !TRANSIENT_STATUSES.has(res.status) || attempt === 1) {
        return res;
      }
      await new Promise((r) => setTimeout(r, 250 + Math.floor(Math.random() * 200)));
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt === 1) throw err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Upstream request failed");
}

function resolveWrapperEndpoint(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  if (trimmed.endsWith("/chat/completions") || trimmed.endsWith("/chat")) {
    return trimmed;
  }
  return `${trimmed}/v1/chat/completions`;
}

/** Call an OpenAI-compatible custom wrapper endpoint. */
export async function callOpenAICompatibleWrapper(
  cfg: TaiHarnessConfig,
  systemPrompt: string,
  messages: TaiMessage[]
): Promise<string> {
  if (!cfg.wrapperUrl) {
    throw new Error("TAI_WRAPPER_URL is not configured");
  }

  const endpoint = resolveWrapperEndpoint(cfg.wrapperUrl);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (cfg.wrapperApiKey) {
    headers.Authorization = `Bearer ${cfg.wrapperApiKey}`;
  }

  const res = await fetchWithTransientRetry(
    endpoint,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: cfg.wrapperModel || cfg.modelAlias,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
        max_tokens: cfg.maxOutputTokens,
        temperature: 0.35,
        stream: false,
      }),
    },
    cfg.requestTimeoutMs
  );

  if (!res.ok) {
    throw new Error(`Wrapper upstream HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    answer?: string;
    content?: string;
  };
  const text =
    data.choices?.[0]?.message?.content?.trim() ??
    data.answer?.trim() ??
    data.content?.trim() ??
    "";
  if (!text) {
    throw new Error("Wrapper returned empty completion");
  }
  return text;
}

/** Call Google AI Studio REST API (handles Gemma systemInstruction quirk automatically). */
export async function callGoogleAiStudio(
  cfg: TaiHarnessConfig,
  modelId: string,
  systemPrompt: string,
  messages: TaiMessage[]
): Promise<string> {
  if (!cfg.googleApiKey) {
    throw new Error("GOOGLE_AI_API_KEY is not configured");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelId
  )}:generateContent`;

  const buildPayload = (foldSystemIntoUser: boolean) => {
    const contents = messages.map((msg, idx) => {
      const text =
        foldSystemIntoUser && idx === 0 && msg.role === "user"
          ? `[System Context]\n${systemPrompt}\n\n[User Question]\n${msg.content}`
          : msg.content;
      return {
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text }],
      };
    });

    const payload: Record<string, unknown> = {
      contents,
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: cfg.maxOutputTokens,
      },
    };

    if (!foldSystemIntoUser) {
      payload.systemInstruction = {
        parts: [{ text: systemPrompt }],
      };
    }
    return payload;
  };

  const preferFolded = modelId.toLowerCase().includes("gemma");
  let res = await fetchWithTransientRetry(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": cfg.googleApiKey,
      },
      body: JSON.stringify(buildPayload(preferFolded)),
    },
    cfg.requestTimeoutMs
  );

  // If a model rejects developer/systemInstruction with HTTP 400, retry once with folded context.
  if (res.status === 400 && !preferFolded) {
    const errBody = await res.text().catch(() => "");
    if (/developer instruction|system.?instruction/i.test(errBody)) {
      res = await fetchWithTransientRetry(
        url,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": cfg.googleApiKey,
          },
          body: JSON.stringify(buildPayload(true)),
        },
        cfg.requestTimeoutMs
      );
    } else {
      throw new Error(`Google AI Studio HTTP 400: ${errBody.slice(0, 140)}`);
    }
  }

  if (!res.ok) {
    throw new Error(`Google AI Studio HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim() ?? "";

  if (!text) {
    throw new Error("Google AI Studio returned empty candidate");
  }
  return text;
}

function normalizeForSearch(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function tokenize(input: string): string[] {
  return normalizeForSearch(input)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);
}

/** Deterministic grounded fallback when upstream LLM APIs are unconfigured or rate-limited. */
export function runLocalKnowledgeFallback(
  docs: TaiKnowledgeDocument[],
  liveSummary: string,
  query: string,
  lang: TaiLanguage,
  assistantName: string
): { answer: string; sources: Array<{ id: string; title: string; href?: string }> } {
  const queryNorm = normalizeForSearch(query);
  const tokens = tokenize(query);

  const scored = docs
    .map((doc) => {
      const body = lang === "vi" ? doc.contentVi : doc.contentEn;
      const hay = normalizeForSearch(`${doc.title} ${doc.category} ${doc.tags.join(" ")} ${body}`);
      let score = 0;

      for (const tag of doc.tags) {
        const tagNorm = normalizeForSearch(tag);
        if (tagNorm && queryNorm.includes(tagNorm)) score += 4;
      }
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 1.5;
      }
      if (normalizeForSearch(doc.category) && queryNorm.includes(normalizeForSearch(doc.category))) {
        score += 2;
      }
      return { doc, score };
    })
    .filter((item) => item.score >= 1.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const asksAboutSchedule =
    /(lich|dat lich|hen|ranh|trong|book|schedule|calendar|slot|meeting|sync|available)/i.test(
      queryNorm
    );

  if (asksAboutSchedule && liveSummary.trim()) {
    const topDoc = scored[0]?.doc;
    const prefix =
      lang === "vi"
        ? `Đây là thông tin lịch trực tiếp hiện tại từ ${assistantName}:\n\n${liveSummary}`
        : `Here is the live schedule snapshot from ${assistantName}:\n\n${liveSummary}`;
    const extra = topDoc
      ? `\n\n${lang === "vi" ? topDoc.contentVi : topDoc.contentEn}`
      : "";
    return {
      answer: `${prefix}${extra}`,
      sources: [
        { id: "live-calendar", title: lang === "vi" ? "Lịch Trực Tiếp" : "Live Calendar", href: "/#calendar" },
        ...(topDoc ? [{ id: topDoc.id, title: topDoc.title, href: topDoc.href }] : []),
      ],
    };
  }

  if (scored.length === 0) {
    return {
      answer:
        lang === "vi"
          ? `${assistantName} hiện chỉ hỗ trợ hỏi đáp các thông tin đã kiểm chứng về ThinkAI Studio (hạ tầng, dự án, TAI Harness, Vault và đặt lịch trao đổi kỹ thuật). Bạn có thể hỏi cụ thể hơn hoặc mở mục Lịch để đặt trao đổi trực tiếp.`
          : `${assistantName} is scoped to verified ThinkAI Studio topics (architecture, projects, TAI Harness, Vault plugins, and booking technical syncs). Try asking a specific studio question or open the Calendar to book a session.`,
      sources: [
        { id: "calendar", title: lang === "vi" ? "Đặt lịch trao đổi" : "Book a Sync", href: "/#calendar" },
      ],
    };
  }

  const bullets = scored
    .map(({ doc }) => `• ${doc.title}: ${lang === "vi" ? doc.contentVi : doc.contentEn}`)
    .join("\n\n");

  const intro =
    lang === "vi"
      ? `Thông tin từ tri thức ThinkAI Studio (${assistantName}):`
      : `From verified ThinkAI Studio knowledge (${assistantName}):`;

  return {
    answer: `${intro}\n\n${bullets}`,
    sources: scored.map(({ doc }) => ({ id: doc.id, title: doc.title, href: doc.href })),
  };
}

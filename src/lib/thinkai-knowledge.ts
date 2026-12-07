import { copy, projects } from "@/data/portfolio";
import { getPublicCalendarPayload } from "@/lib/calendar-store";
import { getPublicStudioPayload, readStudioStore } from "@/lib/studio-store";
import {
  createTaiHarness,
  type TaiChatRequest,
  type TaiChatResponse,
  type TaiKnowledgeDocument,
  type TaiKnowledgeSource,
  type TaiLanguage,
  type TaiTelemetrySnapshot,
} from "@/lib/tai-harness";
import { getTodayInHcmc } from "@/lib/time-utils";

function buildStaticStudioDocs(profile: {
  name: string;
  roleEn: string;
  roleVi: string;
  company: string;
  tenure: string;
  location: string;
}): TaiKnowledgeDocument[] {
  const docs: TaiKnowledgeDocument[] = [
    {
      id: "studio-identity",
      title: `ThinkAI Studio & ${profile.name}`,
      category: "identity",
      tags: ["thinkai", "minh", "binh minh", "veron", "devops", "sre", "systems", "engineer"],
      contentEn: `${copy.en.hero.roleHeadline}. ${copy.en.hero.statement} ${copy.en.hero.body} ${profile.name} works as ${profile.roleEn} at ${profile.company} (${profile.tenure}) in ${profile.location}.`,
      contentVi: `${copy.vi.hero.roleHeadline}. ${copy.vi.hero.statement} ${copy.vi.hero.body} ${profile.name} đang làm ${profile.roleVi} tại ${profile.company} (${profile.tenure}) ở ${profile.location}.`,
      href: "/about",
    },
    {
      id: "tai-harness-plugin",
      title: "TAI Harness (Vault AI Plugin)",
      category: "vault",
      tags: ["tai", "tai-v1-small", "harness", "plugin", "vault", "chatbot", "gemma", "wrapper"],
      contentEn:
        "TAI Harness is ThinkAI Studio's portable TypeScript AI assistant framework packaged for /moc-ban. It supports a virtual model alias (tai-v1-small), dual-adapter routing (Custom OpenAI-compatible Wrapper -> Google AI Studio Gemma 4 31B -> Local Knowledge Fallback), prompt-injection guardrails, sliding-window rate limits, and SRE telemetry.",
      contentVi:
        "TAI Harness là bộ khung trợ lý AI viết bằng TypeScript của ThinkAI Studio, được đóng gói thành plugin cho /moc-ban. Hỗ trợ model alias (tai-v1-small), dual-adapter routing (Custom Wrapper chuẩn OpenAI -> Google AI Studio Gemma 4 31B -> Local Knowledge Fallback), guardrail chống prompt injection, rate limit và telemetry SRE.",
      href: "/moc-ban",
    },
  ];

  for (const proj of projects) {
    docs.push({
      id: `project-${proj.id}`,
      title: proj.content.en.title,
      category: "project",
      tags: [proj.id, ...proj.stack.map((s) => s.toLowerCase()), "architecture", "project"],
      contentEn: `${proj.content.en.summary} Stack: ${proj.stack.join(", ")}. Metric: ${proj.metric.value} (${proj.metric.label.en}).`,
      contentVi: `${proj.content.vi.summary} Công nghệ: ${proj.stack.join(", ")}. Chỉ số: ${proj.metric.value} (${proj.metric.label.vi}).`,
      href: `/products/${proj.id}`,
    });
  }

  return docs;
}

const thinkAiKnowledgeSource: TaiKnowledgeSource = {
  async getDocuments() {
    const studio = await getPublicStudioPayload();
    const baseDocs = buildStaticStudioDocs(studio.profile);

    const faqDocs: TaiKnowledgeDocument[] = studio.faqs.map((faq) => ({
      id: `faq-${faq.id}`,
      title: faq.questionEn,
      category: "faq",
      tags: ["faq", "question", "pricing", "stack", "consulting", "booking"],
      contentEn: `${faq.questionEn} -> ${faq.answerEn}`,
      contentVi: `${faq.questionVi} -> ${faq.answerVi}`,
      href: "/#faq",
    }));

    const catalogDocs: TaiKnowledgeDocument[] = studio.catalog.map((item) => ({
      id: `catalog-${item.id}`,
      title: item.titleEn,
      category: item.module,
      tags: [item.module, item.badge.toLowerCase(), item.status],
      contentEn: `${item.titleEn} (${item.status}): ${item.summaryEn}`,
      contentVi: `${item.titleVi} (${item.status}): ${item.summaryVi}`,
      href: `/${item.module}`,
    }));

    return [...baseDocs, ...faqDocs, ...catalogDocs];
  },

  async getLiveContextSummary(lang: TaiLanguage) {
    const [studio, calendar] = await Promise.all([
      getPublicStudioPayload(),
      getPublicCalendarPayload(),
    ]);
    const today = getTodayInHcmc();
    const upcomingBusy = calendar.events
      .filter((e) => e.date >= today)
      .slice(0, 6)
      .map((e) => `${e.date} ${e.startTime}-${e.endTime} (${e.title})`)
      .join("; ");

    const slots = calendar.settings.defaultAvailableSlots.join(", ");
    if (lang === "vi") {
      return [
        `Trạng thái hợp tác: ${studio.profile.availabilityVi} (Đang nhận dự án: ${studio.profile.acceptingProjects ? "Có" : "Tạm đóng"}).`,
        `Khung giờ mở đặt lịch mặc định (UTC+7): ${slots} (${calendar.settings.slotDurationMin} phút/slot).`,
        upcomingBusy
          ? `Các khung giờ đã có lịch sắp tới: ${upcomingBusy}.`
          : "Hiện chưa có lịch bận nào trong vài ngày tới.",
      ].join("\n");
    }

    return [
      `Availability: ${studio.profile.availabilityEn} (Accepting projects: ${studio.profile.acceptingProjects ? "Yes" : "No"}).`,
      `Default bookable slots (UTC+7): ${slots} (${calendar.settings.slotDurationMin} min/slot).`,
      upcomingBusy
        ? `Upcoming scheduled blocks: ${upcomingBusy}.`
        : "No upcoming busy blocks scheduled in the next few days.",
    ].join("\n");
  },
};

const harness = createTaiHarness({
  knowledgeSource: thinkAiKnowledgeSource,
  config: {
    systemPreamble:
      "You represent ThinkAI Studio (founded by AI & Systems Engineer Nguyễn Bình Minh, working at VERON / Veron Group). Keep answers crisp, technically accurate, and helpful.",
  },
});

export function getEnvUpstreamStatus() {
  return {
    wrapperConfigured: Boolean(process.env.TAI_WRAPPER_URL?.trim()),
    googleKeyConfigured: Boolean(process.env.GOOGLE_AI_API_KEY?.trim()),
    googlePrimaryModel: process.env.TAI_GOOGLE_MODEL?.trim() || "gemma-4-31b-it",
    googleFallbackModel: process.env.TAI_GOOGLE_FALLBACK_MODEL?.trim() || "gemini-2.5-flash-lite",
  };
}

export async function runThinkAiChat(req: TaiChatRequest): Promise<TaiChatResponse> {
  const studio = await readStudioStore();
  const envStatus = getEnvUpstreamStatus();

  return harness.chat(req, {
    enabled: studio.assistant.enabled,
    assistantName: studio.assistant.assistantName,
    modelAlias: studio.assistant.modelAlias,
    preferredRoute: studio.assistant.preferredRoute,
    maxOutputTokens: studio.assistant.maxOutputTokens,
    wrapperUrl: process.env.TAI_WRAPPER_URL?.trim() || undefined,
    wrapperApiKey: process.env.TAI_WRAPPER_API_KEY?.trim() || undefined,
    wrapperModel: process.env.TAI_WRAPPER_MODEL?.trim() || studio.assistant.modelAlias,
    googleApiKey: process.env.GOOGLE_AI_API_KEY?.trim() || undefined,
    googlePrimaryModel: envStatus.googlePrimaryModel,
    googleFallbackModel: envStatus.googleFallbackModel,
  });
}

export function getThinkAiTelemetry(): TaiTelemetrySnapshot {
  return harness.getTelemetry();
}

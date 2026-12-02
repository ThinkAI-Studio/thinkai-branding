import { NextRequest, NextResponse } from "next/server";
import type { TaiLanguage, TaiMessage } from "@/lib/tai-harness";
import { runThinkAiChat } from "@/lib/thinkai-knowledge";

export const dynamic = "force-dynamic";

function extractClientKey(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const rawMessages = body.messages;
    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      return NextResponse.json(
        { error: "messages must be a non-empty array." },
        { status: 400 }
      );
    }

    const parsedMessages: TaiMessage[] = [];
    for (const item of rawMessages) {
      if (!item || typeof item !== "object") {
        return NextResponse.json({ error: "Invalid message item." }, { status: 400 });
      }
      const msg = item as Record<string, unknown>;
      if ((msg.role !== "user" && msg.role !== "assistant") || typeof msg.content !== "string") {
        return NextResponse.json(
          { error: "Each message must contain role ('user'|'assistant') and string content." },
          { status: 400 }
        );
      }
      const trimmed = msg.content.trim();
      if (!trimmed) {
        return NextResponse.json({ error: "Message content cannot be empty." }, { status: 400 });
      }
      if (trimmed.length > 1000) {
        return NextResponse.json(
          { error: "Message content exceeds 1000 characters." },
          { status: 400 }
        );
      }
      parsedMessages.push({ role: msg.role, content: trimmed });
    }

    const lastMessage = parsedMessages[parsedMessages.length - 1];
    if (!lastMessage || lastMessage.role !== "user") {
      return NextResponse.json(
        { error: "The final message in the conversation must be from 'user'." },
        { status: 400 }
      );
    }

    const lang: TaiLanguage = body.lang === "vi" ? "vi" : "en";
    const response = await runThinkAiChat({
      messages: parsedMessages,
      lang,
      clientKey: extractClientKey(req),
    });

    if (response.stage === "disabled") {
      return NextResponse.json(response, { status: 503 });
    }

    if (response.stage === "rate-limit") {
      return NextResponse.json(response, {
        status: 429,
        headers: {
          "Retry-After": String(response.retryAfterSec ?? 30),
        },
      });
    }

    return NextResponse.json(response, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid assistant request payload." }, { status: 400 });
  }
}

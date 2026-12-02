import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { sanitizeText } from "@/lib/calendar-store";
import { appendAuditLog, mutateStudioStore, StudioFaqItem } from "@/lib/studio-store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const questionEn = sanitizeText(body.questionEn, 180);
    const questionVi = sanitizeText(body.questionVi, 180) || questionEn;
    const answerEn = sanitizeText(body.answerEn, 500);
    const answerVi = sanitizeText(body.answerVi, 500) || answerEn;

    if (!questionEn || !answerEn) {
      return NextResponse.json({ error: "Question and answer are required." }, { status: 400 });
    }

    const faq: StudioFaqItem = {
      id: `faq_${crypto.randomUUID().slice(0, 8)}`,
      questionEn,
      questionVi,
      answerEn,
      answerVi,
      visible: typeof body.visible === "boolean" ? body.visible : true,
    };

    const created = await mutateStudioStore((current) => ({
      data: {
        ...current,
        faqs: [...current.faqs, faq],
        auditLog: appendAuditLog(current.auditLog, "CREATE_FAQ", faq.id, faq.questionEn),
      },
      result: faq,
    }));

    return NextResponse.json({ faq: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create FAQ." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const id = sanitizeText(body.id, 64);
    if (!id) {
      return NextResponse.json({ error: "Missing FAQ id." }, { status: 400 });
    }

    const updated = await mutateStudioStore((current) => {
      const idx = current.faqs.findIndex((f) => f.id === id);
      if (idx === -1) return { data: current, result: null };
      const prev = current.faqs[idx];
      const next: StudioFaqItem = {
        ...prev,
        questionEn: typeof body.questionEn === "string" && sanitizeText(body.questionEn, 180)
          ? sanitizeText(body.questionEn, 180)
          : prev.questionEn,
        questionVi: typeof body.questionVi === "string" && sanitizeText(body.questionVi, 180)
          ? sanitizeText(body.questionVi, 180)
          : prev.questionVi,
        answerEn: typeof body.answerEn === "string" && sanitizeText(body.answerEn, 500)
          ? sanitizeText(body.answerEn, 500)
          : prev.answerEn,
        answerVi: typeof body.answerVi === "string" && sanitizeText(body.answerVi, 500)
          ? sanitizeText(body.answerVi, 500)
          : prev.answerVi,
        visible: typeof body.visible === "boolean" ? body.visible : prev.visible,
      };
      const nextFaqs = [...current.faqs];
      nextFaqs[idx] = next;
      return {
        data: {
          ...current,
          faqs: nextFaqs,
          auditLog: appendAuditLog(current.auditLog, "UPDATE_FAQ", next.id, next.questionEn),
        },
        result: next,
      };
    });

    if (!updated) {
      return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
    }
    return NextResponse.json({ faq: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update FAQ." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const id = sanitizeText(req.nextUrl.searchParams.get("id"), 64);
    if (!id) {
      return NextResponse.json({ error: "Missing FAQ id." }, { status: 400 });
    }

    const deleted = await mutateStudioStore((current) => {
      const target = current.faqs.find((f) => f.id === id);
      if (!target) return { data: current, result: false };
      return {
        data: {
          ...current,
          faqs: current.faqs.filter((f) => f.id !== id),
          auditLog: appendAuditLog(current.auditLog, "DELETE_FAQ", target.id, target.questionEn),
        },
        result: true,
      };
    });

    if (!deleted) {
      return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to delete FAQ." }, { status: 500 });
  }
}

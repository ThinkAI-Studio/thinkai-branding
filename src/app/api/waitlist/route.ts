import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { sanitizeText } from "@/lib/calendar-store";
import {
  appendAuditLog,
  mutateStudioStore,
  sanitizeWaitlistPayload,
  STUDIO_STORE_LIMITS,
  WaitlistEntry,
  WaitlistStatus,
} from "@/lib/studio-store";

export const dynamic = "force-dynamic";

const VALID_WAITLIST_STATUSES: WaitlistStatus[] = ["new", "contacted", "archived"];

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const clean = sanitizeWaitlistPayload(body);
    if (!clean) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    type Outcome = { entry: WaitlistEntry; alreadyRegistered: boolean; status: 200 | 201 };
    const outcome = await mutateStudioStore<Outcome>((current) => {
      const existing = current.waitlist.find(
        (w) => w.email === clean.email && w.feature.toLowerCase() === clean.feature.toLowerCase()
      );
      if (existing) {
        return { data: current, result: { entry: existing, alreadyRegistered: true, status: 200 } };
      }

      const entry: WaitlistEntry = {
        id: `wl_${crypto.randomUUID().slice(0, 8)}`,
        email: clean.email,
        name: clean.name,
        feature: clean.feature,
        note: clean.note,
        status: "new",
        createdAt: new Date().toISOString(),
      };

      return {
        data: {
          ...current,
          waitlist: [entry, ...current.waitlist].slice(0, STUDIO_STORE_LIMITS.MAX_WAITLIST_ENTRIES),
          auditLog: appendAuditLog(current.auditLog, "WAITLIST_JOIN", clean.feature, clean.email),
        },
        result: { entry, alreadyRegistered: false, status: 201 },
      };
    });

    return NextResponse.json(
      { entry: outcome.entry, alreadyRegistered: outcome.alreadyRegistered },
      { status: outcome.status }
    );
  } catch {
    return NextResponse.json({ error: "Failed to save waitlist request." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const id = sanitizeText(body.id, 64);
    const nextStatus = body.status as WaitlistStatus;

    if (!id || !VALID_WAITLIST_STATUSES.includes(nextStatus)) {
      return NextResponse.json({ error: "Invalid waitlist status update." }, { status: 400 });
    }

    const updated = await mutateStudioStore((current) => {
      const idx = current.waitlist.findIndex((w) => w.id === id);
      if (idx === -1) return { data: current, result: null };
      const prev = current.waitlist[idx];
      const next: WaitlistEntry = { ...prev, status: nextStatus };
      const nextList = [...current.waitlist];
      nextList[idx] = next;
      return {
        data: {
          ...current,
          waitlist: nextList,
          auditLog: appendAuditLog(current.auditLog, "WAITLIST_STATUS", prev.email, `${prev.status} -> ${nextStatus}`),
        },
        result: next,
      };
    });

    if (!updated) {
      return NextResponse.json({ error: "Waitlist entry not found." }, { status: 404 });
    }
    return NextResponse.json({ entry: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update waitlist entry." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const id = sanitizeText(req.nextUrl.searchParams.get("id"), 64);
    if (!id) {
      return NextResponse.json({ error: "Missing waitlist id." }, { status: 400 });
    }

    const deleted = await mutateStudioStore((current) => {
      const target = current.waitlist.find((w) => w.id === id);
      if (!target) return { data: current, result: false };
      return {
        data: {
          ...current,
          waitlist: current.waitlist.filter((w) => w.id !== id),
          auditLog: appendAuditLog(current.auditLog, "WAITLIST_DELETE", target.email, target.feature),
        },
        result: true,
      };
    });

    if (!deleted) {
      return NextResponse.json({ error: "Waitlist entry not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to delete waitlist entry." }, { status: 500 });
  }
}

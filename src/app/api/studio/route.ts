import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { sanitizeText } from "@/lib/calendar-store";
import {
  appendAuditLog,
  getPublicStudioPayload,
  mutateStudioStore,
  readStudioStore,
  resetStudioStore,
} from "@/lib/studio-store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get("scope");
    if (scope === "admin") {
      if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const store = await readStudioStore();
      return NextResponse.json(
        {
          ...store,
          health: {
            nodeVersion: process.version,
            uptimeSec: Math.round(process.uptime()),
            env: process.env.NODE_ENV ?? "development",
            storeReady: true,
            counts: {
              catalog: store.catalog.length,
              faqs: store.faqs.length,
              waitlist: store.waitlist.length,
              auditLog: store.auditLog.length,
            },
          },
        },
        { status: 200 }
      );
    }

    const pub = await getPublicStudioPayload();
    return NextResponse.json(pub, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to read studio store." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Record<string, unknown>;
    if (body.action === "reset") {
      const reset = await resetStudioStore();
      return NextResponse.json(reset, { status: 200 });
    }

    const updated = await mutateStudioStore((current) => {
      const nextAnnouncement = { ...current.announcement };
      const nextProfile = { ...current.profile };
      const nextAssistant = { ...current.assistant };
      const changedParts: string[] = [];

      if (body.announcement && typeof body.announcement === "object") {
        const ann = body.announcement as Record<string, unknown>;
        if (typeof ann.enabled === "boolean") nextAnnouncement.enabled = ann.enabled;
        if (typeof ann.badgeEn === "string") nextAnnouncement.badgeEn = sanitizeText(ann.badgeEn, 32);
        if (typeof ann.badgeVi === "string") nextAnnouncement.badgeVi = sanitizeText(ann.badgeVi, 32);
        if (typeof ann.textEn === "string") nextAnnouncement.textEn = sanitizeText(ann.textEn, 180);
        if (typeof ann.textVi === "string") nextAnnouncement.textVi = sanitizeText(ann.textVi, 180);
        if (typeof ann.href === "string") nextAnnouncement.href = sanitizeText(ann.href, 120) || "/#calendar";
        changedParts.push("announcement");
      }

      if (body.profile && typeof body.profile === "object") {
        const prof = body.profile as Record<string, unknown>;
        if (typeof prof.name === "string" && sanitizeText(prof.name, 80)) {
          nextProfile.name = sanitizeText(prof.name, 80);
        }
        if (typeof prof.roleEn === "string" && sanitizeText(prof.roleEn, 80)) {
          nextProfile.roleEn = sanitizeText(prof.roleEn, 80);
        }
        if (typeof prof.roleVi === "string" && sanitizeText(prof.roleVi, 80)) {
          nextProfile.roleVi = sanitizeText(prof.roleVi, 80);
        }
        if (typeof prof.company === "string" && sanitizeText(prof.company, 80)) {
          nextProfile.company = sanitizeText(prof.company, 80);
        }
        if (typeof prof.tenure === "string") nextProfile.tenure = sanitizeText(prof.tenure, 60);
        if (typeof prof.email === "string" && sanitizeText(prof.email, 120)) {
          nextProfile.email = sanitizeText(prof.email, 120);
        }
        if (typeof prof.location === "string") nextProfile.location = sanitizeText(prof.location, 80);
        if (typeof prof.availabilityEn === "string") {
          nextProfile.availabilityEn = sanitizeText(prof.availabilityEn, 140);
        }
        if (typeof prof.availabilityVi === "string") {
          nextProfile.availabilityVi = sanitizeText(prof.availabilityVi, 140);
        }
        if (typeof prof.acceptingProjects === "boolean") {
          nextProfile.acceptingProjects = prof.acceptingProjects;
        }
        changedParts.push("profile");
      }

      if (body.assistant && typeof body.assistant === "object") {
        const ast = body.assistant as Record<string, unknown>;
        if (typeof ast.enabled === "boolean") nextAssistant.enabled = ast.enabled;
        if (typeof ast.assistantName === "string" && sanitizeText(ast.assistantName, 24)) {
          nextAssistant.assistantName = sanitizeText(ast.assistantName, 24);
        }
        if (typeof ast.modelAlias === "string" && sanitizeText(ast.modelAlias, 32)) {
          nextAssistant.modelAlias = sanitizeText(ast.modelAlias, 32);
        }
        if (
          ast.preferredRoute === "auto" ||
          ast.preferredRoute === "custom-wrapper" ||
          ast.preferredRoute === "google-ai-studio" ||
          ast.preferredRoute === "local-knowledge"
        ) {
          nextAssistant.preferredRoute = ast.preferredRoute;
        }
        if (typeof ast.maxOutputTokens === "number" && Number.isFinite(ast.maxOutputTokens)) {
          nextAssistant.maxOutputTokens = Math.min(2048, Math.max(128, Math.round(ast.maxOutputTokens)));
        }
        if (typeof ast.welcomeEn === "string" && sanitizeText(ast.welcomeEn, 240)) {
          nextAssistant.welcomeEn = sanitizeText(ast.welcomeEn, 240);
        }
        if (typeof ast.welcomeVi === "string" && sanitizeText(ast.welcomeVi, 240)) {
          nextAssistant.welcomeVi = sanitizeText(ast.welcomeVi, 240);
        }
        changedParts.push("assistant");
      }

      const nextAudit = changedParts.length
        ? appendAuditLog(
            current.auditLog,
            "UPDATE_STUDIO",
            changedParts.join("+"),
            `Updated ${changedParts.join(" and ")} settings.`
          )
        : current.auditLog;

      const data = {
        ...current,
        announcement: nextAnnouncement,
        profile: nextProfile,
        assistant: nextAssistant,
        auditLog: nextAudit,
      };
      return { data, result: data };
    });

    return NextResponse.json(updated, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid studio update payload." }, { status: 400 });
  }
}

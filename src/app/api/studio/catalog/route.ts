import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { sanitizeText } from "@/lib/calendar-store";
import {
  appendAuditLog,
  CatalogModule,
  CatalogStatus,
  mutateStudioStore,
  StudioCatalogItem,
} from "@/lib/studio-store";

export const dynamic = "force-dynamic";

const VALID_MODULES: CatalogModule[] = ["vault", "courses", "pricing", "community", "affiliates"];
const VALID_STATUSES: CatalogStatus[] = ["coming-soon", "early-access", "live"];

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const moduleName = VALID_MODULES.includes(body.module as CatalogModule)
      ? (body.module as CatalogModule)
      : "vault";
    const status = VALID_STATUSES.includes(body.status as CatalogStatus)
      ? (body.status as CatalogStatus)
      : "coming-soon";
    const titleEn = sanitizeText(body.titleEn, 120);
    const titleVi = sanitizeText(body.titleVi, 120) || titleEn;
    const summaryEn = sanitizeText(body.summaryEn, 260);
    const summaryVi = sanitizeText(body.summaryVi, 260) || summaryEn;
    const badge = sanitizeText(body.badge, 32) || moduleName.toUpperCase();
    const priceLabel = sanitizeText(body.priceLabel, 40) || undefined;
    const featured = Boolean(body.featured);

    if (!titleEn || !summaryEn) {
      return NextResponse.json({ error: "Title and summary are required." }, { status: 400 });
    }

    const item: StudioCatalogItem = {
      id: `cat_${crypto.randomUUID().slice(0, 8)}`,
      module: moduleName,
      titleEn,
      titleVi,
      summaryEn,
      summaryVi,
      status,
      badge,
      priceLabel,
      featured,
      createdAt: new Date().toISOString(),
    };

    const created = await mutateStudioStore((current) => ({
      data: {
        ...current,
        catalog: [item, ...current.catalog],
        auditLog: appendAuditLog(current.auditLog, "CREATE_CATALOG", item.module, item.titleEn),
      },
      result: item,
    }));

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create catalog item." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const id = sanitizeText(body.id, 64);
    if (!id) {
      return NextResponse.json({ error: "Missing catalog item id." }, { status: 400 });
    }

    const updated = await mutateStudioStore((current) => {
      const idx = current.catalog.findIndex((c) => c.id === id);
      if (idx === -1) return { data: current, result: null };
      const prev = current.catalog[idx];
      const next: StudioCatalogItem = {
        ...prev,
        module: VALID_MODULES.includes(body.module as CatalogModule) ? (body.module as CatalogModule) : prev.module,
        status: VALID_STATUSES.includes(body.status as CatalogStatus) ? (body.status as CatalogStatus) : prev.status,
        titleEn: typeof body.titleEn === "string" && sanitizeText(body.titleEn, 120) ? sanitizeText(body.titleEn, 120) : prev.titleEn,
        titleVi: typeof body.titleVi === "string" && sanitizeText(body.titleVi, 120) ? sanitizeText(body.titleVi, 120) : prev.titleVi,
        summaryEn: typeof body.summaryEn === "string" && sanitizeText(body.summaryEn, 260) ? sanitizeText(body.summaryEn, 260) : prev.summaryEn,
        summaryVi: typeof body.summaryVi === "string" && sanitizeText(body.summaryVi, 260) ? sanitizeText(body.summaryVi, 260) : prev.summaryVi,
        badge: typeof body.badge === "string" && sanitizeText(body.badge, 32) ? sanitizeText(body.badge, 32) : prev.badge,
        priceLabel: typeof body.priceLabel === "string" ? sanitizeText(body.priceLabel, 40) || undefined : prev.priceLabel,
        featured: typeof body.featured === "boolean" ? body.featured : prev.featured,
      };
      const nextCatalog = [...current.catalog];
      nextCatalog[idx] = next;
      return {
        data: {
          ...current,
          catalog: nextCatalog,
          auditLog: appendAuditLog(current.auditLog, "UPDATE_CATALOG", next.module, `${next.titleEn} -> ${next.status}`),
        },
        result: next,
      };
    });

    if (!updated) {
      return NextResponse.json({ error: "Catalog item not found." }, { status: 404 });
    }
    return NextResponse.json({ item: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update catalog item." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const id = sanitizeText(req.nextUrl.searchParams.get("id"), 64);
    if (!id) {
      return NextResponse.json({ error: "Missing catalog item id." }, { status: 400 });
    }

    const deleted = await mutateStudioStore((current) => {
      const target = current.catalog.find((c) => c.id === id);
      if (!target) return { data: current, result: false };
      return {
        data: {
          ...current,
          catalog: current.catalog.filter((c) => c.id !== id),
          auditLog: appendAuditLog(current.auditLog, "DELETE_CATALOG", target.module, target.titleEn),
        },
        result: true,
      };
    });

    if (!deleted) {
      return NextResponse.json({ error: "Catalog item not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to delete catalog item." }, { status: 500 });
  }
}

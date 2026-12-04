import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { FAQ_DATA } from "@/data/faqs";
import { isValidEmail, sanitizeText } from "@/lib/calendar-store";
import type { TaiRoutePreference } from "@/lib/tai-harness";

export type CatalogModule = "vault" | "courses" | "pricing" | "community" | "affiliates";
export type CatalogStatus = "coming-soon" | "early-access" | "live";
export type WaitlistStatus = "new" | "contacted" | "archived";

export interface StudioAnnouncement {
  enabled: boolean;
  badgeEn: string;
  badgeVi: string;
  textEn: string;
  textVi: string;
  href: string;
}

export interface StudioProfileConfig {
  name: string;
  roleEn: string;
  roleVi: string;
  company: string;
  tenure: string;
  email: string;
  location: string;
  availabilityEn: string;
  availabilityVi: string;
  acceptingProjects: boolean;
}

export interface StudioCatalogItem {
  id: string;
  module: CatalogModule;
  titleEn: string;
  titleVi: string;
  summaryEn: string;
  summaryVi: string;
  status: CatalogStatus;
  badge: string;
  priceLabel?: string;
  featured: boolean;
  createdAt: string;
}

export interface StudioFaqItem {
  id: string;
  questionEn: string;
  questionVi: string;
  answerEn: string;
  answerVi: string;
  visible: boolean;
}

export interface WaitlistEntry {
  id: string;
  email: string;
  name?: string;
  feature: string;
  note?: string;
  status: WaitlistStatus;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  target: string;
  detail: string;
}

export interface StudioAssistantConfig {
  enabled: boolean;
  assistantName: string;
  modelAlias: string;
  preferredRoute: TaiRoutePreference;
  maxOutputTokens: number;
  welcomeEn: string;
  welcomeVi: string;
}

export interface StudioStoreData {
  announcement: StudioAnnouncement;
  profile: StudioProfileConfig;
  assistant: StudioAssistantConfig;
  catalog: StudioCatalogItem[];
  faqs: StudioFaqItem[];
  waitlist: WaitlistEntry[];
  auditLog: AuditLogEntry[];
}

export interface PublicStudioPayload {
  announcement: StudioAnnouncement;
  profile: StudioProfileConfig;
  assistant: StudioAssistantConfig;
  catalog: StudioCatalogItem[];
  faqs: StudioFaqItem[];
}

function resolveStudioDataDir(): string {
  const custom = process.env.THINKAI_DATA_DIR?.trim();
  if (custom) return custom;
  if (process.env.VERCEL === "1" || process.env.VERCEL === "true") {
    return path.join(os.tmpdir(), "thinkai-studio-data");
  }
  return path.join(process.cwd(), "data");
}

const LEGACY_ROUTE_PREFIXES: Array<[string, string]> = [
  ["/wrapped", "/so-cong"],
  ["/vault", "/moc-ban"],
];

function normalizeLegacyRoute(value: string): string {
  for (const [legacy, current] of LEGACY_ROUTE_PREFIXES) {
    if (value === legacy) return current;
    if (value.startsWith(`${legacy}/`)) return `${current}${value.slice(legacy.length)}`;
    if (value.startsWith(`${legacy}?`)) return `${current}${value.slice(legacy.length)}`;
  }
  return value;
}

const DATA_DIR = resolveStudioDataDir();
const STUDIO_STORE_PATH = path.join(DATA_DIR, "studio-store.json");
const MAX_WAITLIST_ENTRIES = 500;
const MAX_AUDIT_ENTRIES = 100;
let studioMemoryFallback: StudioStoreData | null = null;

function isReadOnlyFsError(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException | undefined)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

// shortcut: In-process writeQueue assumes single-replica Next.js server; migrate to SQLite WAL/Postgres before multi-replica scaling.
let studioWriteQueue: Promise<unknown> = Promise.resolve();

function enqueueStudioWrite<T>(fn: () => Promise<T>): Promise<T> {
  const next = studioWriteQueue.then(fn, fn);
  studioWriteQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function appendAuditLog(
  logs: AuditLogEntry[],
  action: string,
  target: string,
  detail: string
): AuditLogEntry[] {
  const entry: AuditLogEntry = {
    id: `aud_${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    action: sanitizeText(action, 48),
    target: sanitizeText(target, 64),
    detail: sanitizeText(detail, 180),
  };
  return [entry, ...logs].slice(0, MAX_AUDIT_ENTRIES);
}

export function createStudioSeedData(): StudioStoreData {
  const nowIso = new Date().toISOString();
  return {
    announcement: {
      enabled: true,
      badgeEn: "2026 WORK LEDGER",
      badgeVi: "SỔ CÔNG 2026",
      textEn: "2026 is almost over — see how you & your AI coding agents shipped all year with tai-wrapped.",
      textVi: "Sắp hết năm 2026 — xem cả năm qua bạn & AI Agent đã code cùng nhau thế nào với tai-wrapped.",
      href: "/so-cong",
    },
    profile: {
      name: "Nguyễn Bình Minh",
      roleEn: "Systems Engineer",
      roleVi: "Systems Engineer",
      company: "Veron Group",
      tenure: "Nov 2026 — Present",
      email: "binhminh.sysops@gmail.com",
      location: "Ho Chi Minh City, Vietnam",
      availabilityEn: "Open for systems & infrastructure collaborations",
      availabilityVi: "Sẵn sàng hợp tác dự án hệ thống & hạ tầng",
      acceptingProjects: true,
    },
    assistant: {
      enabled: true,
      assistantName: "TAI",
      modelAlias: "tai-v1-small",
      preferredRoute: "auto",
      maxOutputTokens: 640,
      welcomeEn:
        "Hi! I'm TAI (tai-v1-small). Ask me about ThinkAI Studio architecture, projects, Vault plugins, or live booking slots.",
      welcomeVi:
        "Chào bạn! Mình là TAI (tai-v1-small). Bạn có thể hỏi về kiến trúc ThinkAI Studio, dự án, Vault plugin hoặc lịch trống tuần này.",
    },
    catalog: [
      {
        id: "cat_vault_tai_harness",
        module: "vault",
        titleEn: "TAI Harness — Portable AI Assistant Plugin",
        titleVi: "TAI Harness — Plugin Trợ Lý AI Đóng Gói Cho Vault",
        summaryEn:
          "Production TypeScript AI harness with dual-adapter routing (Custom Wrapper + Google AI Studio Gemma 4 31B), prompt-injection guardrails, and SRE telemetry.",
        summaryVi:
          "Bộ khung AI Harness chuẩn production với dual-adapter routing (Custom Wrapper + Google AI Studio Gemma 4 31B), guardrail chống prompt injection và telemetry SRE.",
        status: "early-access",
        badge: "PLUGIN",
        priceLabel: "Early Access",
        featured: true,
        createdAt: nowIso,
      },
      {
        id: "cat_vault_templates",
        module: "vault",
        titleEn: "Production Next.js & Design System Templates",
        titleVi: "Bộ Next.js Templates & Design System Chuẩn Production",
        summaryEn: "Clean architectural starter kits with strict CSP, WebGL shaders, and accessibility defaults.",
        summaryVi: "Bộ template kiến trúc sạch với CSP nghiêm ngặt, WebGL shader và chuẩn accessibility.",
        status: "coming-soon",
        badge: "VAULT",
        priceLabel: "Studio Pro",
        featured: true,
        createdAt: nowIso,
      },
      {
        id: "cat_vault_skills",
        module: "vault",
        titleEn: "Portable AI Agent SKILL.md Playbooks",
        titleVi: "Gói SKILL.md Playbooks Cho AI Agent",
        summaryEn: "Deterministic verification workflows and SRE runbooks packaged as portable agent skills.",
        summaryVi: "Quy trình kiểm chứng ổn định và SRE runbook đóng gói thành skill cho AI Agent.",
        status: "coming-soon",
        badge: "SKILL.MD",
        priceLabel: "Free · MIT",
        featured: true,
        createdAt: nowIso,
      },
      {
        id: "cat_course_k3s",
        module: "courses",
        titleEn: "Production Systems & K3s Architecture",
        titleVi: "Hệ Thống Production & Kiến Trúc K3s",
        summaryEn: "Container hardening, bare-metal observability, and resilient deployment pipelines.",
        summaryVi: "Hardening container, observability trên bare-metal và pipeline triển khai ổn định.",
        status: "coming-soon",
        badge: "SYSTEMS",
        priceLabel: "Free · Open-Source",
        featured: true,
        createdAt: nowIso,
      },
      {
        id: "cat_vault_prompts",
        module: "vault",
        titleEn: "ThinkAI UI & Shader Master Prompts",
        titleVi: "Kho UI & Shader Master Prompts",
        summaryEn: "Free open-source MIT UI components, WebGL2 shaders, and 6-layer reproducible Master Prompts.",
        summaryVi: "Kho UI mã nguồn mở MIT, WebGL2 shaders và Master Prompt 6 tầng sẵn sàng áp dụng cho dự án thực tế.",
        status: "live",
        badge: "MIT",
        priceLabel: "Free · MIT",
        featured: true,
        createdAt: nowIso,
      },
      {
        id: "cat_community_sync",
        module: "community",
        titleEn: "Weekly Engineering & Architecture Syncs",
        titleVi: "Phiên Chia Sẻ Kiến Trúc Hàng Tuần",
        summaryEn: "Live system teardown sessions, member showcases, and infrastructure Q&A.",
        summaryVi: "Phân tích kiến trúc hệ thống thực tế, chia sẻ dự án và hỏi đáp hạ tầng.",
        status: "coming-soon",
        badge: "COMMUNITY",
        featured: false,
        createdAt: nowIso,
      },
    ],
    faqs: FAQ_DATA.map((item) => ({
      id: item.id,
      questionEn: item.question.en,
      questionVi: item.question.vi,
      answerEn: item.answer.en,
      answerVi: item.answer.vi,
      visible: true,
    })),
    waitlist: [
      {
        id: "wl_sample_01",
        email: "architect@veron-demo.dev",
        name: "Minh Nguyen",
        feature: "Vault Template Download",
        note: "Interested in Next.js + Three.js starter kit.",
        status: "new",
        createdAt: nowIso,
      },
    ],
    auditLog: [
      {
        id: "aud_init_01",
        timestamp: nowIso,
        action: "INIT",
        target: "studio-store",
        detail: "Initialized Studio Control Plane baseline store.",
      },
    ],
  };
}

async function writeStudioAtomicUnlocked(data: StudioStoreData): Promise<StudioStoreData> {
  studioMemoryFallback = data;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = path.join(DATA_DIR, `.studio-store.${crypto.randomUUID()}.tmp`);
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmpPath, STUDIO_STORE_PATH);
  } catch (err) {
    if (!isReadOnlyFsError(err)) throw err;
  }
  return data;
}

async function readStudioStoreUnlocked(): Promise<StudioStoreData> {
  try {
    const raw = await fs.readFile(STUDIO_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StudioStoreData>;
    const seed = createStudioSeedData();
    const resolved = {
      announcement: {
        ...seed.announcement,
        ...(parsed.announcement ?? {}),
      },
      profile: { ...seed.profile, ...(parsed.profile ?? {}) },
      assistant: { ...seed.assistant, ...(parsed.assistant ?? {}) },
      catalog: Array.isArray(parsed.catalog) ? parsed.catalog : seed.catalog,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : seed.faqs,
      waitlist: Array.isArray(parsed.waitlist) ? parsed.waitlist : seed.waitlist,
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : seed.auditLog,
    };
    resolved.announcement.href = normalizeLegacyRoute(resolved.announcement.href);
    studioMemoryFallback = resolved;
    return resolved;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code;
    if (isReadOnlyFsError(err)) {
      if (!studioMemoryFallback) studioMemoryFallback = createStudioSeedData();
      return studioMemoryFallback;
    }
    if (code !== "ENOENT") {
      throw err;
    }
    if (studioMemoryFallback) return studioMemoryFallback;
    return writeStudioAtomicUnlocked(createStudioSeedData());
  }
}

export async function readStudioStore(): Promise<StudioStoreData> {
  try {
    return await readStudioStoreUnlocked();
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code;
    if (code !== "ENOENT") {
      throw err;
    }
    return enqueueStudioWrite(() => readStudioStoreUnlocked());
  }
}

export async function mutateStudioStore<T>(
  mutator: (current: StudioStoreData) => Promise<{ data: StudioStoreData; result: T }> | { data: StudioStoreData; result: T }
): Promise<T> {
  return enqueueStudioWrite(async () => {
    const current = await readStudioStoreUnlocked();
    const { data, result } = await mutator(current);
    await writeStudioAtomicUnlocked(data);
    return result;
  });
}

export async function resetStudioStore(): Promise<StudioStoreData> {
  return enqueueStudioWrite(async () => writeStudioAtomicUnlocked(createStudioSeedData()));
}

export async function getPublicStudioPayload(): Promise<PublicStudioPayload> {
  const store = await readStudioStore();
  return {
    announcement: store.announcement,
    profile: store.profile,
    assistant: store.assistant,
    catalog: store.catalog,
    faqs: store.faqs.filter((f) => f.visible),
  };
}

export function sanitizeWaitlistPayload(body: Record<string, unknown>) {
  const email = sanitizeText(body.email, 160).toLowerCase();
  const feature = sanitizeText(body.feature, 120) || "ThinkAI Studio Early Access";
  const name = sanitizeText(body.name, 80) || undefined;
  const note = sanitizeText(body.note, 280) || undefined;

  if (!isValidEmail(email)) {
    return null;
  }
  return { email, feature, name, note };
}

export const STUDIO_STORE_LIMITS = {
  MAX_WAITLIST_ENTRIES,
  MAX_AUDIT_ENTRIES,
};

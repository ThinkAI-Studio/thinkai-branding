import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {
  addMinutesToTime,
  getTodayInHcmc,
  hasTimeOverlap,
  isValidDate,
  isValidTime,
  timeToMinutes,
} from "@/lib/time-utils";

export {
  addMinutesToTime,
  getTodayInHcmc,
  hasTimeOverlap,
  isValidDate,
  isValidTime,
  timeToMinutes,
};

export type CalendarCategory =
  | "veron"
  | "work"
  | "focus"
  | "available"
  | "meeting"
  | "booked";

export type CalendarVisibility = "public" | "busy-only";

export type BookingStatus = "pending" | "approved" | "declined" | "cancelled";

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  title: string;
  category: CalendarCategory;
  visibility: CalendarVisibility;
  notes?: string;
  createdAt: string;
}

export interface BookingRequest {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  requesterName: string;
  requesterEmail: string;
  topic: string;
  notes?: string;
  status: BookingStatus;
  linkedEventId?: string;
  createdAt: string;
}

export interface CalendarSettings {
  sectionVisible: boolean;
  acceptingBookings: boolean;
  statusHeadlineEn: string;
  statusHeadlineVi: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  slotDurationMin: number;
  timezone: string;
  defaultAvailableSlots: string[];
}

export interface CalendarStoreData {
  settings: CalendarSettings;
  events: CalendarEvent[];
  bookings: BookingRequest[];
}

export interface PublicCalendarPayload {
  settings: CalendarSettings;
  events: CalendarEvent[];
  occupiedSlots: Array<{
    date: string;
    startTime: string;
    endTime: string;
    source: "event" | "booking";
  }>;
}

function resolveCalendarDataDir(): string {
  const custom = process.env.THINKAI_DATA_DIR?.trim();
  if (custom) return custom;
  if (process.env.VERCEL === "1" || process.env.VERCEL === "true") {
    return path.join(os.tmpdir(), "thinkai-studio-data");
  }
  return path.join(process.cwd(), "data");
}

const DATA_DIR = resolveCalendarDataDir();
const STORE_PATH = path.join(DATA_DIR, "calendar-store.json");
let calendarMemoryFallback: CalendarStoreData | null = null;

function isReadOnlyFsError(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException | undefined)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

// shortcut: In-process writeQueue assumes single-replica Next.js server; migrate to SQLite WAL/Postgres before multi-replica scaling.
let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function createSeedData(): CalendarStoreData {
  const today = getTodayInHcmc(0);
  const tomorrow = getTodayInHcmc(1);
  const dayAfter = getTodayInHcmc(2);
  const nowIso = new Date().toISOString();

  return {
    settings: {
      sectionVisible: true,
      acceptingBookings: true,
      statusHeadlineEn: "AI Engineer @ VERON (Veron Group) · Open for Technical Syncs",
      statusHeadlineVi: "AI Engineer @ VERON (Veron Group) · Sẵn sàng trao đổi kỹ thuật",
      workingHoursStart: "09:00",
      workingHoursEnd: "21:00",
      slotDurationMin: 60,
      timezone: "Asia/Ho_Chi_Minh (GMT+7)",
      defaultAvailableSlots: ["10:00", "13:00", "16:30", "19:30"],
    },
    events: [
      {
        id: "evt_veron_today",
        date: today,
        startTime: "09:00",
        endTime: "12:00",
        title: "Veron Group — Local AI Infrastructure",
        category: "veron",
        visibility: "public",
        notes: "Production cluster orchestration & model serving pipelines.",
        createdAt: nowIso,
      },
      {
        id: "evt_thinkai_today",
        date: today,
        startTime: "14:00",
        endTime: "16:00",
        title: "ThinkAI Studio — Systems Architecture Sprint",
        category: "work",
        visibility: "public",
        notes: "Go edge runtime & telemetry hardening.",
        createdAt: nowIso,
      },
      {
        id: "evt_open_tomorrow",
        date: tomorrow,
        startTime: "10:00",
        endTime: "11:30",
        title: "Open Office Hours — Architecture & DevOps Review",
        category: "available",
        visibility: "public",
        notes: "Available for system audits, K3s topology, or project syncs.",
        createdAt: nowIso,
      },
      {
        id: "evt_focus_tomorrow",
        date: tomorrow,
        startTime: "15:00",
        endTime: "17:00",
        title: "Internal Cluster Hardening",
        category: "focus",
        visibility: "busy-only",
        notes: "Private security & zero-trust tunnel rotation.",
        createdAt: nowIso,
      },
      {
        id: "evt_veron_day2",
        date: dayAfter,
        startTime: "09:00",
        endTime: "11:30",
        title: "Veron Group — Deep-Tech Systems Sync",
        category: "veron",
        visibility: "public",
        createdAt: nowIso,
      },
    ],
    bookings: [
      {
        id: "bkg_sample_01",
        date: dayAfter,
        startTime: "16:30",
        endTime: "17:30",
        requesterName: "Alex Tran",
        requesterEmail: "alex.tran@example.com",
        topic: "K3s Bare-Metal Observability Audit",
        notes: "Looking to review Prometheus + Grafana + Tailscale mesh setup.",
        status: "pending",
        createdAt: nowIso,
      },
    ],
  };
}

export function isValidEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 160 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  );
}

export function sanitizeText(value: unknown, maxLen = 200): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

async function writeAtomicUnlocked(data: CalendarStoreData): Promise<CalendarStoreData> {
  calendarMemoryFallback = data;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = path.join(DATA_DIR, `.calendar-store.${crypto.randomUUID()}.tmp`);
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmpPath, STORE_PATH);
  } catch (err) {
    if (!isReadOnlyFsError(err)) throw err;
  }
  return data;
}

async function readCalendarStoreUnlocked(): Promise<CalendarStoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<CalendarStoreData>;
    const seed = createSeedData();
    const resolved = {
      settings: { ...seed.settings, ...(parsed.settings ?? {}) },
      events: Array.isArray(parsed.events) ? parsed.events : seed.events,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : seed.bookings,
    };
    calendarMemoryFallback = resolved;
    return resolved;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code;
    if (isReadOnlyFsError(err)) {
      if (!calendarMemoryFallback) calendarMemoryFallback = createSeedData();
      return calendarMemoryFallback;
    }
    if (code !== "ENOENT") {
      throw err;
    }
    if (calendarMemoryFallback) return calendarMemoryFallback;
    return writeAtomicUnlocked(createSeedData());
  }
}

export async function readCalendarStore(): Promise<CalendarStoreData> {
  try {
    return await readCalendarStoreUnlocked();
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | undefined)?.code;
    if (code !== "ENOENT") {
      throw err;
    }
    return enqueueWrite(() => readCalendarStoreUnlocked());
  }
}

export async function mutateCalendarStore<T>(
  mutator: (current: CalendarStoreData) => Promise<{ data: CalendarStoreData; result: T }> | { data: CalendarStoreData; result: T }
): Promise<T> {
  return enqueueWrite(async () => {
    const current = await readCalendarStoreUnlocked();
    const { data, result } = await mutator(current);
    await writeAtomicUnlocked(data);
    return result;
  });
}

export async function resetCalendarStore(): Promise<CalendarStoreData> {
  return enqueueWrite(async () => {
    const seed = createSeedData();
    return writeAtomicUnlocked(seed);
  });
}

export async function getPublicCalendarPayload(): Promise<PublicCalendarPayload> {
  const store = await readCalendarStore();

  const publicEvents: CalendarEvent[] = store.events.map((evt) =>
    evt.visibility === "busy-only"
      ? {
          ...evt,
          title: "Busy · Scheduled Block",
          notes: undefined,
        }
      : evt
  );

  const occupiedSlots: PublicCalendarPayload["occupiedSlots"] = [];

  for (const evt of store.events) {
    if (evt.category !== "available") {
      occupiedSlots.push({
        date: evt.date,
        startTime: evt.startTime,
        endTime: evt.endTime,
        source: "event",
      });
    }
  }

  for (const bkg of store.bookings) {
    if (bkg.status === "pending" || bkg.status === "approved") {
      occupiedSlots.push({
        date: bkg.date,
        startTime: bkg.startTime,
        endTime: bkg.endTime,
        source: "booking",
      });
    }
  }

  return {
    settings: store.settings,
    events: publicEvents,
    occupiedSlots,
  };
}

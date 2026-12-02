import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  CalendarCategory,
  CalendarEvent,
  CalendarVisibility,
  isValidDate,
  isValidTime,
  mutateCalendarStore,
  sanitizeText,
  timeToMinutes,
} from "@/lib/calendar-store";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES: CalendarCategory[] = [
  "veron",
  "work",
  "focus",
  "available",
  "meeting",
  "booked",
];

const VALID_VISIBILITIES: CalendarVisibility[] = ["public", "busy-only"];

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const date = body.date;
    const startTime = body.startTime;
    const endTime = body.endTime;
    const title = sanitizeText(body.title, 120);
    const notes = sanitizeText(body.notes, 320);
    const category = VALID_CATEGORIES.includes(body.category as CalendarCategory)
      ? (body.category as CalendarCategory)
      : "work";
    const visibility = VALID_VISIBILITIES.includes(body.visibility as CalendarVisibility)
      ? (body.visibility as CalendarVisibility)
      : "public";

    if (!isValidDate(date) || !isValidTime(startTime) || !isValidTime(endTime) || !title) {
      return NextResponse.json({ error: "Invalid event fields." }, { status: 400 });
    }
    if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      return NextResponse.json({ error: "End time must be after start time." }, { status: 400 });
    }

    const newEvent: CalendarEvent = {
      id: `evt_${crypto.randomUUID().slice(0, 8)}`,
      date,
      startTime,
      endTime,
      title,
      category,
      visibility,
      notes: notes || undefined,
      createdAt: new Date().toISOString(),
    };

    const created = await mutateCalendarStore((current) => {
      const data = {
        ...current,
        events: [...current.events, newEvent],
      };
      return { data, result: newEvent };
    });

    return NextResponse.json({ event: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create event." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const id = sanitizeText(body.id, 64);
    if (!id) {
      return NextResponse.json({ error: "Missing event id." }, { status: 400 });
    }

    const updated = await mutateCalendarStore((current) => {
      const idx = current.events.findIndex((e) => e.id === id);
      if (idx === -1) return { data: current, result: null };

      const prev = current.events[idx];
      const nextDate = isValidDate(body.date) ? body.date : prev.date;
      const nextStart = isValidTime(body.startTime) ? body.startTime : prev.startTime;
      const nextEnd = isValidTime(body.endTime) ? body.endTime : prev.endTime;
      if (timeToMinutes(nextEnd) <= timeToMinutes(nextStart)) {
        throw new Error("INVALID_TIME_RANGE");
      }

      const nextEvent: CalendarEvent = {
        ...prev,
        date: nextDate,
        startTime: nextStart,
        endTime: nextEnd,
        title: typeof body.title === "string" && sanitizeText(body.title, 120)
          ? sanitizeText(body.title, 120)
          : prev.title,
        category: VALID_CATEGORIES.includes(body.category as CalendarCategory)
          ? (body.category as CalendarCategory)
          : prev.category,
        visibility: VALID_VISIBILITIES.includes(body.visibility as CalendarVisibility)
          ? (body.visibility as CalendarVisibility)
          : prev.visibility,
        notes: typeof body.notes === "string" ? sanitizeText(body.notes, 320) || undefined : prev.notes,
      };

      const nextEvents = [...current.events];
      nextEvents[idx] = nextEvent;
      return { data: { ...current, events: nextEvents }, result: nextEvent };
    });

    if (!updated) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }
    return NextResponse.json({ event: updated }, { status: 200 });
  } catch (err) {
    const msg = err instanceof Error && err.message === "INVALID_TIME_RANGE"
      ? "End time must be after start time."
      : "Failed to update event.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const id = sanitizeText(req.nextUrl.searchParams.get("id"), 64);
    if (!id) {
      return NextResponse.json({ error: "Missing event id." }, { status: 400 });
    }

    const deleted = await mutateCalendarStore((current) => {
      const exists = current.events.some((e) => e.id === id);
      if (!exists) return { data: current, result: false };

      const nextEvents = current.events.filter((e) => e.id !== id);
      const nextBookings = current.bookings.map((b) =>
        b.linkedEventId === id ? { ...b, linkedEventId: undefined } : b
      );
      return {
        data: { ...current, events: nextEvents, bookings: nextBookings },
        result: true,
      };
    });

    if (!deleted) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to delete event." }, { status: 500 });
  }
}

import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  addMinutesToTime,
  BookingRequest,
  BookingStatus,
  CalendarEvent,
  getTodayInHcmc,
  hasTimeOverlap,
  isValidDate,
  isValidEmail,
  isValidTime,
  mutateCalendarStore,
  sanitizeText,
  timeToMinutes,
} from "@/lib/calendar-store";

export const dynamic = "force-dynamic";

const VALID_STATUSES: BookingStatus[] = ["pending", "approved", "declined", "cancelled"];
const MAX_BOOKINGS_STORED = 300;
const MAX_PENDING_PER_EMAIL_PER_DAY = 3;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const date = body.date;
    const startTime = body.startTime;
    const requesterName = sanitizeText(body.requesterName, 80);
    const requesterEmail = sanitizeText(body.requesterEmail, 160).toLowerCase();
    const topic = sanitizeText(body.topic, 120);
    const notes = sanitizeText(body.notes, 320);

    if (
      !isValidDate(date) ||
      !isValidTime(startTime) ||
      !requesterName ||
      !isValidEmail(requesterEmail) ||
      !topic
    ) {
      return NextResponse.json({ error: "Please fill in valid booking details." }, { status: 400 });
    }

    const minDate = getTodayInHcmc(0);
    const maxDate = getTodayInHcmc(90);
    if (date < minDate || date > maxDate) {
      return NextResponse.json(
        { error: "Bookings must be within today and the next 90 days." },
        { status: 400 }
      );
    }

    type BookingOutcome =
      | { error: string; status: 409 | 429 }
      | { booking: BookingRequest; status: 201 };

    const outcome = await mutateCalendarStore<BookingOutcome>((current) => {
      if (!current.settings.acceptingBookings) {
        return {
          data: current,
          result: { error: "Bookings are currently paused by admin.", status: 409 as const },
        };
      }

      const pendingForEmailToday = current.bookings.filter(
        (b) => b.date === date && b.requesterEmail === requesterEmail && b.status === "pending"
      ).length;
      if (pendingForEmailToday >= MAX_PENDING_PER_EMAIL_PER_DAY) {
        return {
          data: current,
          result: { error: "Too many pending requests for this date.", status: 429 as const },
        };
      }

      const endTime =
        isValidTime(body.endTime) && timeToMinutes(body.endTime) > timeToMinutes(startTime)
          ? body.endTime
          : addMinutesToTime(startTime, current.settings.slotDurationMin);

      const eventConflict = current.events.some(
        (evt) =>
          evt.date === date &&
          evt.category !== "available" &&
          hasTimeOverlap(startTime, endTime, evt.startTime, evt.endTime)
      );

      const bookingConflict = current.bookings.some(
        (bkg) =>
          bkg.date === date &&
          (bkg.status === "pending" || bkg.status === "approved") &&
          hasTimeOverlap(startTime, endTime, bkg.startTime, bkg.endTime)
      );

      if (eventConflict || bookingConflict) {
        return {
          data: current,
          result: { error: "Selected time slot is already occupied.", status: 409 as const },
        };
      }

      const newBooking: BookingRequest = {
        id: `bkg_${crypto.randomUUID().slice(0, 8)}`,
        date,
        startTime,
        endTime,
        requesterName,
        requesterEmail,
        topic,
        notes: notes || undefined,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      return {
        data: {
          ...current,
          bookings: [newBooking, ...current.bookings].slice(0, MAX_BOOKINGS_STORED),
        },
        result: { booking: newBooking, status: 201 as const },
      };
    });

    if ("error" in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }
    return NextResponse.json({ booking: outcome.booking }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit booking request." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const id = sanitizeText(body.id, 64);
    const nextStatus = body.status as BookingStatus;

    if (!id || !VALID_STATUSES.includes(nextStatus)) {
      return NextResponse.json({ error: "Invalid booking status update." }, { status: 400 });
    }

    type PatchOutcome =
      | { error: string; status: 404 | 409 }
      | { booking: BookingRequest; status: 200 };

    const outcome = await mutateCalendarStore<PatchOutcome>((current) => {
      const idx = current.bookings.findIndex((b) => b.id === id);
      if (idx === -1) return { data: current, result: { error: "Booking not found.", status: 404 as const } };

      const prev = current.bookings[idx];
      let nextEvents = [...current.events];
      let linkedEventId = prev.linkedEventId;

      if (nextStatus === "approved") {
        // Re-check slot conflicts before approving to prevent double-booking
        const eventConflict = current.events.some(
          (evt) =>
            evt.id !== linkedEventId &&
            evt.date === prev.date &&
            evt.category !== "available" &&
            hasTimeOverlap(prev.startTime, prev.endTime, evt.startTime, evt.endTime)
        );
        const approvedConflict = current.bookings.some(
          (bkg) =>
            bkg.id !== prev.id &&
            bkg.date === prev.date &&
            bkg.status === "approved" &&
            hasTimeOverlap(prev.startTime, prev.endTime, bkg.startTime, bkg.endTime)
        );
        if (eventConflict || approvedConflict) {
          return {
            data: current,
            result: { error: "Cannot approve: time slot is already occupied.", status: 409 as const },
          };
        }

        if (!linkedEventId || !nextEvents.some((e) => e.id === linkedEventId)) {
          const bookedEvt: CalendarEvent = {
            id: `evt_bkg_${crypto.randomUUID().slice(0, 6)}`,
            date: prev.date,
            startTime: prev.startTime,
            endTime: prev.endTime,
            title: `Booked: ${prev.topic}`,
            category: "booked",
            visibility: "public",
            notes: `Confirmed session with ${prev.requesterName}`,
            createdAt: new Date().toISOString(),
          };
          nextEvents.push(bookedEvt);
          linkedEventId = bookedEvt.id;
        }
      } else if (nextStatus === "declined" || nextStatus === "cancelled") {
        if (linkedEventId) {
          nextEvents = nextEvents.filter((e) => e.id !== linkedEventId);
          linkedEventId = undefined;
        }
      }

      const nextBooking: BookingRequest = {
        ...prev,
        status: nextStatus,
        linkedEventId,
      };
      const nextBookings = [...current.bookings];
      nextBookings[idx] = nextBooking;

      return {
        data: { ...current, events: nextEvents, bookings: nextBookings },
        result: { booking: nextBooking, status: 200 as const },
      };
    });

    if ("error" in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }
    return NextResponse.json({ booking: outcome.booking }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update booking." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const id = sanitizeText(req.nextUrl.searchParams.get("id"), 64);
    if (!id) {
      return NextResponse.json({ error: "Missing booking id." }, { status: 400 });
    }

    const deleted = await mutateCalendarStore((current) => {
      const target = current.bookings.find((b) => b.id === id);
      if (!target) return { data: current, result: false };

      const nextBookings = current.bookings.filter((b) => b.id !== id);
      const nextEvents = target.linkedEventId
        ? current.events.filter((e) => e.id !== target.linkedEventId)
        : current.events;

      return {
        data: { ...current, events: nextEvents, bookings: nextBookings },
        result: true,
      };
    });

    if (!deleted) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to delete booking." }, { status: 500 });
  }
}

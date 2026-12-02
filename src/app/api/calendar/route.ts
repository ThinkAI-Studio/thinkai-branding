import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  getPublicCalendarPayload,
  isValidTime,
  mutateCalendarStore,
  readCalendarStore,
  resetCalendarStore,
  sanitizeText,
} from "@/lib/calendar-store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get("scope");
    if (scope === "admin") {
      if (!isAdminAuthorized(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const store = await readCalendarStore();
      return NextResponse.json(store, { status: 200 });
    }
    const pub = await getPublicCalendarPayload();
    return NextResponse.json(pub, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to read calendar data." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Record<string, unknown>;
    if (body.action === "reset") {
      const seed = await resetCalendarStore();
      return NextResponse.json(seed, { status: 200 });
    }

    const updated = await mutateCalendarStore((current) => {
      const nextSettings = { ...current.settings };

      if (typeof body.sectionVisible === "boolean") {
        nextSettings.sectionVisible = body.sectionVisible;
      }
      if (typeof body.acceptingBookings === "boolean") {
        nextSettings.acceptingBookings = body.acceptingBookings;
      }
      if (typeof body.statusHeadlineEn === "string") {
        nextSettings.statusHeadlineEn = sanitizeText(body.statusHeadlineEn, 140);
      }
      if (typeof body.statusHeadlineVi === "string") {
        nextSettings.statusHeadlineVi = sanitizeText(body.statusHeadlineVi, 140);
      }
      if (isValidTime(body.workingHoursStart)) {
        nextSettings.workingHoursStart = body.workingHoursStart;
      }
      if (isValidTime(body.workingHoursEnd)) {
        nextSettings.workingHoursEnd = body.workingHoursEnd;
      }
      if (typeof body.slotDurationMin === "number" && [30, 45, 60, 90].includes(body.slotDurationMin)) {
        nextSettings.slotDurationMin = body.slotDurationMin;
      }
      if (Array.isArray(body.defaultAvailableSlots)) {
        const cleanSlots = Array.from(
          new Set(body.defaultAvailableSlots.filter((s): s is string => isValidTime(s)))
        ).sort();
        nextSettings.defaultAvailableSlots = cleanSlots;
      }

      const data = { ...current, settings: nextSettings };
      return { data, result: data };
    });

    return NextResponse.json(updated, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }
}

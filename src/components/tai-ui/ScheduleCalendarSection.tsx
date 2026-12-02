"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar as CalendarIcon, CheckCircle2, ChevronLeft, ChevronRight, Clock, SlidersHorizontal } from "lucide-react";
import { RevealBlock } from "@/components/tai-ui/MotionPrimitives";
import { useLanguage } from "@/context/LanguageContext";
import {
  addMinutesToTime as addMinutes,
  getTodayInHcmc as getTodayHcmcIso,
  timeToMinutes as toMinutes,
} from "@/lib/time-utils";
import type { CalendarCategory, CalendarEvent, PublicCalendarPayload } from "@/lib/calendar-store";

function formatLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const CATEGORY_META: Record<
  CalendarCategory,
  { dotClass: string; badgeClass: string; labelEn: string; labelVi: string; hostEn: string; hostVi: string }
> = {
  veron: {
    dotClass: "bg-[#4ade80]",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    labelEn: "VERON GROUP",
    labelVi: "VERON GROUP",
    hostEn: "Veron Group · Minh",
    hostVi: "Veron Group · Minh",
  },
  work: {
    dotClass: "bg-[#38bdf8]",
    badgeClass: "bg-[#2985b8]/15 text-[#7dd3fc] border-[#38bdf8]/35",
    labelEn: "ENGINEERING",
    labelVi: "KỸ THUẬT",
    hostEn: "ThinkAI Studio",
    hostVi: "ThinkAI Studio",
  },
  focus: {
    dotClass: "bg-neutral-400",
    badgeClass: "bg-white/[0.06] text-neutral-300 border-white/[0.12]",
    labelEn: "FOCUS BLOCK",
    labelVi: "TẬP TRUNG",
    hostEn: "ThinkAI Studio",
    hostVi: "ThinkAI Studio",
  },
  available: {
    dotClass: "bg-[#38bdf8]",
    badgeClass: "bg-sky-500/15 text-[#7dd3fc] border-sky-400/35",
    labelEn: "OPEN HOURS",
    labelVi: "LỊCH TRỐNG",
    hostEn: "Open Slot · ICT",
    hostVi: "Lịch trống · ICT",
  },
  meeting: {
    dotClass: "bg-violet-400",
    badgeClass: "bg-violet-500/15 text-violet-300 border-violet-400/35",
    labelEn: "MEETING",
    labelVi: "CUỘC HỌP",
    hostEn: "Booked Session",
    hostVi: "Lịch họp",
  },
  booked: {
    dotClass: "bg-[#f97316]",
    badgeClass: "bg-[#f97316]/15 text-[#fdba74] border-[#f97316]/35",
    labelEn: "BOOKED",
    labelVi: "ĐÃ ĐẶT",
    hostEn: "Booked Session",
    hostVi: "Đã đặt lịch",
  },
};

export function ScheduleCalendarSection() {
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [payload, setPayload] = useState<PublicCalendarPayload | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayHcmcIso());
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    const today = getTodayHcmcIso();
    const [y, m] = today.split("-").map(Number);
    return { year: y, month: m - 1 };
  });

  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [requesterName, setRequesterName] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookingSuccessId, setBookingSuccessId] = useState<string | null>(null);

  const fetchCalendar = useCallback(async () => {
    try {
      const res = await fetch("/api/calendar?scope=public", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as PublicCalendarPayload;
      setPayload(data);
    } catch {
      // ignore transient network errors
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const pull = () => {
      fetch("/api/calendar?scope=public", { cache: "no-store" })
        .then((res) => (res.ok ? (res.json() as Promise<PublicCalendarPayload>) : null))
        .then((data) => {
          if (!cancelled && data) setPayload(data);
        })
        .catch(() => {});
    };
    pull();
    window.addEventListener("focus", pull);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", pull);
    };
  }, []);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    if (!payload) return map;
    for (const evt of payload.events) {
      const arr = map.get(evt.date) ?? [];
      arr.push(evt);
      map.set(evt.date, arr);
    }
    for (const [k, list] of map.entries()) {
      list.sort((a, b) => a.startTime.localeCompare(b.startTime));
      map.set(k, list);
    }
    return map;
  }, [payload]);

  const selectedEvents = useMemo(
    () => eventsByDate.get(selectedDate) ?? [],
    [eventsByDate, selectedDate]
  );

  const computedSlots = useMemo(() => {
    if (!payload) return [];
    const dur = payload.settings.slotDurationMin || 60;
    const candidateStarts = new Set(payload.settings.defaultAvailableSlots);
    for (const evt of selectedEvents) {
      if (evt.category === "available") {
        candidateStarts.add(evt.startTime);
      }
    }
    const sorted = Array.from(candidateStarts).sort();
    const occupied = payload.occupiedSlots.filter((o) => o.date === selectedDate);

    return sorted.map((startTime) => {
      const endTime = addMinutes(startTime, dur);
      const s1 = toMinutes(startTime);
      const e1 = toMinutes(endTime);
      const isBusy = occupied.some((o) => {
        const s2 = toMinutes(o.startTime);
        const e2 = toMinutes(o.endTime);
        return s1 < e2 && s2 < e1;
      });
      return { startTime, endTime, isBusy };
    });
  }, [payload, selectedDate, selectedEvents]);

  // DesignCode 5-week Monday-first continuous grid (35 cells, always showing leading/trailing dates)
  const gridCells = useMemo(() => {
    const firstOfMonth = new Date(viewMonth.year, viewMonth.month, 1);
    const offset = (firstOfMonth.getDay() + 6) % 7;
    const gridStart = new Date(viewMonth.year, viewMonth.month, 1 - offset);
    const cells: Array<{
      iso: string;
      day: number;
      dateObj: Date;
      inCurrentMonth: boolean;
      monthUpper: string;
    }> = [];

    for (let i = 0; i < 35; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const monthUpper = new Intl.DateTimeFormat(isVi ? "vi-VN" : "en-US", {
        month: "long",
      })
        .format(d)
        .toUpperCase();
      cells.push({
        iso: formatLocalIsoDate(d),
        day: d.getDate(),
        dateObj: d,
        inCurrentMonth: d.getMonth() === viewMonth.month && d.getFullYear() === viewMonth.year,
        monthUpper,
      });
    }
    return cells;
  }, [viewMonth, isVi]);

  if (payload && !payload.settings.sectionVisible) {
    return null;
  }

  const todayIso = getTodayHcmcIso();
  const rangeStart = gridCells[0]?.dateObj ?? new Date(viewMonth.year, viewMonth.month, 1);
  const rangeEnd = gridCells[gridCells.length - 1]?.dateObj ?? new Date(viewMonth.year, viewMonth.month + 1, 0);
  const fmtSpan = (d: Date) =>
    new Intl.DateTimeFormat(isVi ? "vi-VN" : "en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
  const rangeHeading = `${fmtSpan(rangeStart)} – ${fmtSpan(rangeEnd)}`;

  const weekdayLabels = isVi
    ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
    : ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !payload) return;
    setIsSubmitting(true);
    setSubmitError(null);
    setBookingSuccessId(null);

    const endTime = addMinutes(selectedSlot, payload.settings.slotDurationMin || 60);

    try {
      const res = await fetch("/api/calendar/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDate,
          startTime: selectedSlot,
          endTime,
          requesterName,
          requesterEmail,
          topic,
          notes,
        }),
      });
      const json = (await res.json()) as { booking?: { id: string }; error?: string };
      if (!res.ok) {
        setSubmitError(json.error ?? (isVi ? "Không thể đặt lịch." : "Could not submit booking."));
      } else {
        setBookingSuccessId(json.booking?.id ?? "confirmed");
        setSelectedSlot(null);
        setRequesterName("");
        setRequesterEmail("");
        setTopic("");
        setNotes("");
        await fetchCalendar();
      }
    } catch {
      setSubmitError(isVi ? "Lỗi kết nối máy chủ." : "Network error while booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="calendar"
      aria-labelledby="calendar-heading"
      className="relative z-20 bg-transparent py-14 sm:py-20 border-t border-white/[0.08] tai-container-lines"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="tai-content-stage w-full p-5 sm:p-7 lg:p-8 space-y-6">
          {/* Compact Section Eyebrow + Status */}
          <RevealBlock className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#7dd3fc]">
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>09 / {isVi ? "LỊCH TRỰC TIẾP & ĐẶT HẸN" : "LIVE SCHEDULE & BOOKING"}</span>
              </div>
              <h2
                id="calendar-heading"
                className="text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[#ededed]"
              >
                {payload
                  ? isVi
                    ? payload.settings.statusHeadlineVi
                    : payload.settings.statusHeadlineEn
                  : isVi
                    ? "Lịch làm việc & Đặt lịch hẹn trực tiếp."
                    : "Live studio schedule & direct booking."}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="tai-cal-toolbar-pill inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#090b10] border border-white/[0.1] font-mono text-[11px] text-neutral-300">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    payload?.settings.acceptingBookings === false ? "bg-amber-400" : "bg-[#4ade80]"
                  }`}
                />
                <span>
                  {payload?.settings.acceptingBookings === false
                    ? isVi
                      ? "TẠM ĐÓNG ĐẶT LỊCH"
                      : "BOOKINGS PAUSED"
                    : isVi
                      ? "ĐANG MỞ ĐẶT LỊCH"
                      : "ACCEPTING BOOKINGS"}
                </span>
              </span>
              <Link
                href="/admin"
                className="tai-cal-toolbar-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] font-mono text-[11px] font-semibold text-neutral-200 transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{isVi ? "Quản trị /admin" : "Admin"}</span>
              </Link>
            </div>
          </RevealBlock>

          {/* DesignCode Single-Row Calendar Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-white tai-tabular">
                {rangeHeading}
              </h3>
              <div className="inline-flex items-center rounded-lg border border-white/[0.12] bg-[#0a0d13] overflow-hidden font-mono text-[11px]">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setViewMonth((prev) =>
                      prev.month === 0
                        ? { year: prev.year - 1, month: 11 }
                        : { year: prev.year, month: prev.month - 1 }
                    )
                  }
                  className="px-2.5 py-1.5 text-neutral-300 hover:bg-white/[0.08] cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const [y, m] = todayIso.split("-").map(Number);
                    setViewMonth({ year: y, month: m - 1 });
                    setSelectedDate(todayIso);
                    setSelectedSlot(null);
                  }}
                  className="px-3 py-1.5 border-x border-white/[0.1] text-neutral-300 hover:text-white hover:bg-white/[0.08] uppercase tracking-wider cursor-pointer transition-colors"
                >
                  {isVi ? "Hôm nay" : "Today"}
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setViewMonth((prev) =>
                      prev.month === 11
                        ? { year: prev.year + 1, month: 0 }
                        : { year: prev.year, month: prev.month + 1 }
                    )
                  }
                  className="px-2.5 py-1.5 text-neutral-300 hover:bg-white/[0.08] cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="tai-cal-toolbar-pill px-3 py-1.5 rounded-lg bg-[#0a0d13] border border-white/[0.1] text-neutral-300">
                Ho Chi Minh time · ICT (UTC+7)
              </span>
              <span className="tai-cal-toolbar-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a0d13] border border-white/[0.1] text-neutral-300 uppercase tracking-wider text-[10px]">
                <span className="w-2 h-2 rounded-full bg-[#4ade80]" />
                Veron Group
              </span>
              <span className="tai-cal-toolbar-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a0d13] border border-white/[0.1] text-neutral-300 uppercase tracking-wider text-[10px]">
                <span className="w-2 h-2 rounded-full bg-[#38bdf8]" />
                Engineering
              </span>
              <span className="tai-cal-toolbar-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a0d13] border border-white/[0.1] text-neutral-300 uppercase tracking-wider text-[10px]">
                <span className="w-2 h-2 rounded-full bg-[#f97316]" />
                Booked
              </span>
            </div>
          </div>

          {/* Full-Width 7-Column x 5-Row DesignCode Monolithic Grid */}
          <div className="space-y-2 overflow-x-auto">
            <div className="min-w-[760px] space-y-2">
              <div className="grid grid-cols-7 gap-2 px-1 font-mono text-[11px] uppercase tracking-widest text-neutral-400">
                {weekdayLabels.map((lbl) => (
                  <div key={lbl}>{lbl}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {gridCells.map((cell, idx) => {
                  const dayEvents = eventsByDate.get(cell.iso) ?? [];
                  const isSelected = cell.iso === selectedDate;
                  const isToday = cell.iso === todayIso;
                  const showMonthPrefix = idx === 0 || cell.day === 1;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      data-calendar-day={cell.iso}
                      data-selected={isSelected ? "true" : undefined}
                      onClick={() => {
                        setSelectedDate(cell.iso);
                        setSelectedSlot(null);
                        setSubmitError(null);
                      }}
                      className={`tai-cal-cell min-h-[112px] sm:min-h-[128px] rounded-xl p-2.5 flex flex-col justify-start gap-2 text-left border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#11151f] border-[#38bdf8]/75 ring-1 ring-[#38bdf8]/40"
                          : isToday
                            ? "bg-[#0c0f16] border-white/[0.18] hover:border-[#38bdf8]/60"
                            : "bg-[#090b10] border-white/[0.08] hover:border-white/[0.22]"
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-1 font-mono text-xs tai-tabular">
                        <span
                          className={
                            isSelected || isToday
                              ? "text-white font-semibold"
                              : cell.inCurrentMonth
                                ? "text-neutral-300"
                                : "text-neutral-500"
                          }
                        >
                          {showMonthPrefix ? (
                            <span>
                              <span className="text-[10px] tracking-wider text-neutral-500 mr-1">
                                {cell.monthUpper}
                              </span>
                              <span>{cell.day}</span>
                            </span>
                          ) : (
                            cell.day
                          )}
                        </span>

                        {dayEvents.length > 0 ? (
                          <span className="text-[10px] font-mono text-neutral-400">
                            {dayEvents.length}
                          </span>
                        ) : isToday ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                        ) : null}
                      </div>

                      <div className="w-full space-y-1.5">
                        {dayEvents.slice(0, 2).map((evt) => {
                          const meta = CATEGORY_META[evt.category];
                          return (
                            <div
                              key={evt.id}
                              className="tai-cal-event-card rounded-lg bg-[#141821] border border-white/[0.10] p-2 space-y-1 w-full"
                            >
                              <div className="text-[11px] sm:text-xs font-semibold text-white leading-snug line-clamp-2">
                                {evt.title}
                              </div>
                              <div className="font-mono text-[10px] text-neutral-400 tai-tabular">
                                {evt.startTime} – {evt.endTime} ICT
                              </div>
                              <div className="flex items-center gap-1.5 pt-0.5">
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
                                <span className="text-[10px] text-neutral-400 truncate">
                                  {isVi ? meta.hostVi : meta.hostEn}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                        {dayEvents.length > 2 && (
                          <div className="font-mono text-[10px] text-[#7dd3fc] px-1">
                            +{dayEvents.length - 2} {isVi ? "hoạt động" : "more"}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Docked Selected-Day Agenda & Direct Booking Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 border-t border-white/[0.08] items-start">
            {/* Left 5 Cols: Selected Day Agenda */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7dd3fc]">
                    {isVi ? "CHI TIẾT NGÀY ĐÃ CHỌN" : "SELECTED DATE AGENDA"}
                  </div>
                  <div className="font-mono text-base font-bold text-white tai-tabular mt-0.5">
                    {selectedDate}
                  </div>
                </div>
                <span className="font-mono text-[11px] text-neutral-400">
                  {selectedEvents.length} {isVi ? "hoạt động" : "blocks"}
                </span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {selectedEvents.length === 0 ? (
                  <div className="p-3.5 rounded-lg bg-[#050609] border border-white/[0.06] font-mono text-xs text-neutral-400">
                    {isVi
                      ? "Chưa có block cố định — chọn khung giờ bên cạnh để đặt lịch."
                      : "No fixed schedule blocks — choose an open slot to request a booking."}
                  </div>
                ) : (
                  selectedEvents.map((evt) => {
                    const meta = CATEGORY_META[evt.category];
                    return (
                      <div
                        key={evt.id}
                        className="p-3 rounded-lg bg-[#050609] border border-white/[0.08] space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                          <span className="inline-flex items-center gap-1.5 text-[#7dd3fc] font-bold tai-tabular">
                            <Clock className="w-3 h-3" />
                            {evt.startTime} – {evt.endTime}
                          </span>
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${meta.badgeClass}`}>
                            {isVi ? meta.labelVi : meta.labelEn}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-white">{evt.title}</div>
                        {evt.notes && (
                          <p className="text-xs text-neutral-400 leading-relaxed">{evt.notes}</p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right 7 Cols: Direct Slot Picker & Booking Request */}
            <div className="lg:col-span-7 space-y-3 lg:border-l lg:border-white/[0.08] lg:pl-6">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="uppercase tracking-wider text-neutral-300 font-bold">
                  {isVi ? "Đặt lịch hẹn nhanh" : "Request a Time Slot"}
                </span>
                <span className="text-neutral-500">
                  {payload?.settings.slotDurationMin ?? 60}m · GMT+7
                </span>
              </div>

              {payload?.settings.acceptingBookings === false ? (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 font-mono text-xs text-amber-300">
                  {isVi
                    ? "Admin đang tạm khóa nhận lịch mới. Vui lòng quay lại sau."
                    : "Direct bookings are temporarily paused by admin."}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {computedSlots.map((slot) => {
                    const isPicked = selectedSlot === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={slot.isBusy}
                        data-booking-slot={slot.startTime}
                        onClick={() => {
                          setSelectedSlot(isPicked ? null : slot.startTime);
                          setBookingSuccessId(null);
                          setSubmitError(null);
                        }}
                        className={`px-2.5 py-2 rounded-lg font-mono text-xs border transition-colors tai-tabular ${
                          slot.isBusy
                            ? "bg-white/[0.02] border-white/[0.05] text-neutral-600 line-through cursor-not-allowed"
                            : isPicked
                              ? "bg-[#ededed] text-[#05070a] border-white font-bold cursor-pointer"
                              : "bg-[#050609] text-neutral-200 border-white/[0.12] hover:border-[#38bdf8] cursor-pointer"
                        }`}
                      >
                        {slot.startTime}
                      </button>
                    );
                  })}
                </div>
              )}

              {bookingSuccessId && (
                <div
                  data-testid="booking-confirmation"
                  className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/35 flex items-start gap-2.5 text-xs font-mono text-emerald-400"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">
                      {isVi
                        ? `Đã gửi yêu cầu đặt lịch (${bookingSuccessId})!`
                        : `Booking request submitted (${bookingSuccessId})!`}
                    </div>
                    <div className="text-[11px] opacity-85 mt-0.5">
                      {isVi
                        ? "Lịch đang chờ duyệt ở /admin và sẽ hiển thị lên lịch công khai ngay khi xác nhận."
                        : "Queued in /admin for confirmation and immediately locks the selected slot."}
                    </div>
                  </div>
                </div>
              )}

              {selectedSlot && (
                <form onSubmit={handleBookingSubmit} className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      placeholder={isVi ? "Tên của bạn *" : "Your name *"}
                      value={requesterName}
                      onChange={(e) => setRequesterName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#38bdf8]"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email *"
                      value={requesterEmail}
                      onChange={(e) => setRequesterEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#38bdf8]"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder={isVi ? "Chủ đề trao đổi (VD: Review K3s / Hệ thống) *" : "Session topic (e.g. Architecture Review) *"}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#38bdf8]"
                  />
                  <textarea
                    rows={2}
                    placeholder={isVi ? "Ghi chú thêm (tuỳ chọn)" : "Additional context (optional)"}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#38bdf8]"
                  />

                  {submitError && (
                    <div className="text-xs font-mono text-red-400">{submitError}</div>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-[#7dd3fc] tai-tabular">
                      {selectedDate} · {selectedSlot}
                    </span>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-lg bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
                    >
                      {isSubmitting
                        ? isVi
                          ? "Đang gửi..."
                          : "Submitting..."
                        : isVi
                          ? "Gửi yêu cầu đặt lịch"
                          : "Confirm Request"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

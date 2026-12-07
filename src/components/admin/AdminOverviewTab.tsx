"use client";

import React, { useMemo } from "react";
import {
  Activity,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  Inbox,
  Layers,
  Radio,
  ShieldCheck,
  X,
} from "@/components/tai-ui/icons";
import type { BookingStatus, CalendarStoreData } from "@/lib/calendar-store";
import type { StudioStoreData } from "@/lib/studio-store";
import { getTodayInHcmc } from "@/lib/time-utils";

export interface StudioHealth {
  nodeVersion: string;
  uptimeSec: number;
  env: string;
  storeReady: boolean;
}

interface AdminOverviewTabProps {
  isVi: boolean;
  calendarStore: CalendarStoreData | null;
  studioStore: (StudioStoreData & { health?: StudioHealth }) | null;
  onToggleAnnouncement: () => Promise<void>;
  onToggleCalendarVisible: () => Promise<void>;
  onToggleAcceptingBookings: () => Promise<void>;
  onToggleAcceptingProjects: () => Promise<void>;
  onBookingStatus: (id: string, status: BookingStatus) => Promise<void>;
  onNavigateTab: (tab: "schedule" | "bookings" | "waitlist" | "cms" | "catalog") => void;
}

function getHcmcIsoOffset(offsetDays: number): { iso: string; shortLabel: string } {
  const iso = getTodayInHcmc(offsetDays);
  const dt = new Date(Date.now() + offsetDays * 86_400_000);
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    weekday: "short",
  }).format(dt);
  return { iso, shortLabel: `${weekday} ${iso.slice(8, 10)}` };
}

export function AdminOverviewTab({
  isVi,
  calendarStore,
  studioStore,
  onToggleAnnouncement,
  onToggleCalendarVisible,
  onToggleAcceptingBookings,
  onToggleAcceptingProjects,
  onBookingStatus,
  onNavigateTab,
}: AdminOverviewTabProps) {
  const pendingBookings = useMemo(
    () => calendarStore?.bookings.filter((b) => b.status === "pending") ?? [],
    [calendarStore]
  );
  const approvedCount = calendarStore?.bookings.filter((b) => b.status === "approved").length ?? 0;
  const veronCount = calendarStore?.events.filter((e) => e.category === "veron").length ?? 0;
  const studioEventCount = (calendarStore?.events.length ?? 0) - veronCount;
  const newLeads = studioStore?.waitlist.filter((w) => w.status === "new").length ?? 0;
  const totalLeads = studioStore?.waitlist.length ?? 0;
  const visibleFaqs = studioStore?.faqs.filter((f) => f.visible).length ?? 0;

  // 7-day rolling operational workload chart data
  const chartDays = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => getHcmcIsoOffset(i));
    return days.map((d) => {
      const dayEvents = (calendarStore?.events ?? []).filter((e) => e.date === d.iso);
      const veron = dayEvents.filter((e) => e.category === "veron").length;
      const studio = dayEvents.filter((e) => e.category !== "veron").length;
      const bookings = (calendarStore?.bookings ?? []).filter(
        (b) => b.date === d.iso && (b.status === "pending" || b.status === "approved")
      ).length;
      return { ...d, veron, studio, bookings, total: veron + studio + bookings };
    });
  }, [calendarStore]);

  const maxLoad = Math.max(3, ...chartDays.map((d) => d.total));

  const kpis = [
    {
      label: isVi ? "KHỐI LỊCH HOẠT ĐỘNG" : "SCHEDULED BLOCKS",
      value: calendarStore?.events.length ?? 0,
      trend: `${veronCount} Veron · ${studioEventCount} Studio`,
      trendTone: "text-[#7dd3fc]",
      icon: Calendar,
      tab: "schedule" as const,
    },
    {
      label: isVi ? "YÊU CẦU CHỜ DUYỆT" : "PENDING BOOKINGS",
      value: pendingBookings.length,
      trend: `${approvedCount} ${isVi ? "đã duyệt" : "approved"}`,
      trendTone: pendingBookings.length > 0 ? "text-amber-400" : "text-emerald-400",
      icon: CheckCircle2,
      tab: "bookings" as const,
    },
    {
      label: isVi ? "PHỄU WAITLIST" : "WAITLIST PIPELINE",
      value: totalLeads,
      trend: `+${newLeads} ${isVi ? "mới" : "new leads"}`,
      trendTone: "text-[#7dd3fc]",
      icon: Inbox,
      tab: "waitlist" as const,
    },
    {
      label: isVi ? "CATALOG & XUẤT BẢN" : "CATALOG & PUBLISHING",
      value: studioStore?.catalog.length ?? 0,
      trend: `${visibleFaqs} FAQs · ${studioStore?.announcement.enabled ? "Banner ON" : "Banner OFF"}`,
      trendTone: "text-emerald-400",
      icon: Layers,
      tab: "catalog" as const,
    },
  ];

  const switches = [
    {
      label: isVi ? "Banner thông báo" : "Announcement Banner",
      active: Boolean(studioStore?.announcement.enabled),
      onClick: onToggleAnnouncement,
      icon: Radio,
    },
    {
      label: isVi ? "Calendar công khai" : "Public #calendar",
      active: calendarStore?.settings.sectionVisible ?? true,
      onClick: onToggleCalendarVisible,
      icon: Calendar,
    },
    {
      label: isVi ? "Nhận đặt lịch mới" : "Booking Gate",
      active: calendarStore?.settings.acceptingBookings ?? true,
      onClick: onToggleAcceptingBookings,
      icon: CheckCircle2,
    },
    {
      label: isVi ? "Nhận dự án mới" : "Open for Projects",
      active: studioStore?.profile.acceptingProjects ?? true,
      onClick: onToggleAcceptingProjects,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Section A: 4-Card Uniform ERP KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigateTab(item.tab)}
              className="tai-surface-card rounded-xl bg-[#090b10] border border-white/[0.08] hover:border-[#38bdf8]/45 p-4 text-left transition-colors cursor-pointer space-y-2.5"
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                <span>{item.label}</span>
                <Icon className="w-3.5 h-3.5 text-[#7dd3fc]" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-white tai-tabular">
                  {item.value}
                </span>
                <span className={`font-mono text-[11px] font-semibold ${item.trendTone}`}>
                  {item.trend}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Section B: 65% / 35% Asymmetric Operational Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 8 Cols: Operational Load — Next 7 Days Chart Widget */}
        <div className="tai-surface-card lg:col-span-8 rounded-xl bg-[#090b10] border border-white/[0.08] p-5 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-white">
                <BarChart3 className="w-4 h-4 text-[#7dd3fc]" />
                <span>{isVi ? "Mật độ vận hành — 7 ngày tới" : "Operational Load — Next 7 Days"}</span>
              </div>
              <p className="text-xs text-neutral-400 font-mono">
                {isVi
                  ? "Phân bổ khối công việc Veron Group, Studio và lịch đặt hẹn (GMT+7)"
                  : "Rolling capacity across Veron Group blocks, Studio sprints, and bookings (GMT+7)"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-[#4ade80]" />
                Veron
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-[#38bdf8]" />
                Studio
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-[#f97316]" />
                Bookings
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-44 pt-4 border-t border-white/[0.06]">
            {chartDays.map((day) => {
              const veronPct = (day.veron / maxLoad) * 100;
              const studioPct = (day.studio / maxLoad) * 100;
              const bookingPct = (day.bookings / maxLoad) * 100;
              return (
                <div key={day.iso} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-[10px] text-neutral-400 tai-tabular">{day.total}</span>
                  <div className="w-full max-w-[38px] flex-1 rounded-lg bg-[#050609] border border-white/[0.06] p-1 flex flex-col justify-end gap-0.5 overflow-hidden">
                    {day.bookings > 0 && (
                      <div
                        style={{ height: `${Math.max(10, bookingPct)}%` }}
                        className="w-full rounded-sm bg-[#f97316]"
                        title={`Bookings: ${day.bookings}`}
                      />
                    )}
                    {day.studio > 0 && (
                      <div
                        style={{ height: `${Math.max(10, studioPct)}%` }}
                        className="w-full rounded-sm bg-[#38bdf8]"
                        title={`Studio: ${day.studio}`}
                      />
                    )}
                    {day.veron > 0 && (
                      <div
                        style={{ height: `${Math.max(10, veronPct)}%` }}
                        className="w-full rounded-sm bg-[#4ade80]"
                        title={`Veron: ${day.veron}`}
                      />
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-neutral-400 uppercase tai-tabular">
                    {day.shortLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 4 Cols: System Distribution & Live Switches */}
        <div className="tai-surface-card lg:col-span-4 rounded-xl bg-[#090b10] border border-white/[0.08] p-5 space-y-4">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
            {isVi ? "Điều khiển Trạng thái Live" : "System Switches & Telemetry"}
          </h2>

          <div className="space-y-2">
            {switches.map((sw) => {
              const Icon = sw.icon;
              return (
                <div
                  key={sw.label}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#050609] border border-white/[0.06]"
                >
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] text-neutral-200">
                    <Icon className="w-3.5 h-3.5 text-[#7dd3fc]" />
                    {sw.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => void sw.onClick()}
                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                      sw.active
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/35"
                        : "bg-white/[0.05] text-neutral-400 border border-white/[0.1]"
                    }`}
                  >
                    {sw.active ? "ON" : "OFF"}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/[0.06] space-y-1.5 font-mono text-[11px] text-neutral-400">
            <div className="flex justify-between">
              <span>Runtime</span>
              <span className="text-neutral-200">{studioStore?.health?.nodeVersion ?? "Node 24"}</span>
            </div>
            <div className="flex justify-between">
              <span>Uptime</span>
              <span className="text-neutral-200 tai-tabular">{studioStore?.health?.uptimeSec ?? 0}s</span>
            </div>
            <div className="flex justify-between">
              <span>Security</span>
              <span className="text-[#7dd3fc]">CSP · HSTS · DENY</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section C: Actionable ERP Data Tables Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 7 Cols: Pending Approvals Table */}
        <div className="tai-surface-card xl:col-span-7 rounded-xl bg-[#090b10] border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              {isVi ? "Hàng đợi Duyệt Booking" : "Pending Booking Action Queue"}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab("bookings")}
              className="font-mono text-[11px] text-[#7dd3fc] hover:underline cursor-pointer"
            >
              {isVi ? "Xem tất cả →" : "Open Queue →"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#050609] text-[10px] uppercase tracking-wider text-neutral-400">
                  <th className="py-2.5 px-4">Slot</th>
                  <th className="py-2.5 px-4">Requester</th>
                  <th className="py-2.5 px-4">Topic</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingBookings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center text-neutral-500">
                      {isVi ? "Không có yêu cầu chờ duyệt." : "All booking requests processed."}
                    </td>
                  </tr>
                ) : (
                  pendingBookings.slice(0, 5).map((bkg) => (
                    <tr key={bkg.id} className="border-b border-white/[0.05] hover:bg-white/[0.02]">
                      <td className="py-3 px-4 text-[#7dd3fc] whitespace-nowrap tai-tabular">
                        {bkg.date} {bkg.startTime}
                      </td>
                      <td className="py-3 px-4 text-neutral-200 whitespace-nowrap">
                        {bkg.requesterName}
                      </td>
                      <td className="py-3 px-4 text-white font-semibold max-w-[200px] truncate">
                        {bkg.topic}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void onBookingStatus(bkg.id, "approved")}
                            aria-label={`Quick approve ${bkg.topic}`}
                            className="p-1.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/35 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onBookingStatus(bkg.id, "declined")}
                            aria-label={`Quick decline ${bkg.topic}`}
                            className="p-1.5 rounded bg-white/[0.05] hover:bg-white/[0.12] text-neutral-300 border border-white/[0.12] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 5 Cols: Recent Audit Ledger */}
        <div className="tai-surface-card xl:col-span-5 rounded-xl bg-[#090b10] border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-white">
              <Activity className="w-3.5 h-3.5 text-[#7dd3fc]" />
              <span>{isVi ? "Nhật ký Audit ERP" : "Audit Ledger"}</span>
            </div>
            <span className="font-mono text-[10px] text-neutral-500">
              {studioStore?.auditLog.length ?? 0} entries
            </span>
          </div>

          <div className="overflow-x-auto max-h-[280px] overflow-y-auto">
            <table className="w-full text-left border-collapse font-mono text-[11px]">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#050609] text-[10px] uppercase tracking-wider text-neutral-400">
                  <th className="py-2 px-4">Action</th>
                  <th className="py-2 px-4">Target</th>
                  <th className="py-2 px-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody>
                {(studioStore?.auditLog ?? []).slice(0, 10).map((entry) => (
                  <tr key={entry.id} className="border-b border-white/[0.05] hover:bg-white/[0.02]">
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className="px-1.5 py-0.5 rounded bg-[#2985b8]/15 text-[#7dd3fc] text-[10px] font-bold">
                        {entry.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-neutral-200 max-w-[160px] truncate" title={entry.detail}>
                      {entry.target}
                    </td>
                    <td className="py-2.5 px-4 text-right text-neutral-500 whitespace-nowrap tai-tabular">
                      {entry.timestamp.slice(11, 19)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

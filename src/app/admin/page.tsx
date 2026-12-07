"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  Calendar as CalendarIcon,
  Check,
  Cpu,
  Download,
  Edit3,
  FileText,
  Inbox,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  Sun,
  Trash2,
  LogOut,
  Users,
  X,
} from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";
import { getTodayInHcmc } from "@/lib/time-utils";
import { AdminOverviewTab, type StudioHealth } from "@/components/admin/AdminOverviewTab";
import { AdminWaitlistTab } from "@/components/admin/AdminWaitlistTab";
import { AdminContentTab } from "@/components/admin/AdminContentTab";
import { AdminCatalogTab } from "@/components/admin/AdminCatalogTab";
import {
  AdminAssistantTab,
  type AdminAssistantEnvStatus,
} from "@/components/admin/AdminAssistantTab";
import type { TaiTelemetrySnapshot } from "@/lib/tai-harness/types";
import type {
  BookingStatus,
  CalendarCategory,
  CalendarEvent,
  CalendarStoreData,
  CalendarVisibility,
} from "@/lib/calendar-store";
import type {
  CatalogStatus,
  StudioAnnouncement,
  StudioAssistantConfig,
  StudioCatalogItem,
  StudioFaqItem,
  StudioProfileConfig,
  StudioStoreData,
  WaitlistStatus,
} from "@/lib/studio-store";

type AdminTab = "overview" | "schedule" | "bookings" | "waitlist" | "cms" | "catalog" | "assistant" | "settings";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { language, toggleLanguage } = useLanguage();
  const isVi = language === "vi";

  const [store, setStore] = useState<CalendarStoreData | null>(null);
  const [studioStore, setStudioStore] = useState<(StudioStoreData & { health?: StudioHealth }) | null>(null);
  const [assistantMeta, setAssistantMeta] = useState<{
    config: StudioAssistantConfig;
    env: AdminAssistantEnvStatus;
    telemetry: TaiTelemetrySnapshot;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [authMode, setAuthMode] = useState<"token" | "local-dev" | "locked" | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);
  const globalSearchRef = useRef<HTMLInputElement>(null);

  // Schedule tab state
  const [catFilter, setCatFilter] = useState<"all" | CalendarCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [evtDate, setEvtDate] = useState(() => getTodayInHcmc());
  const [evtStart, setEvtStart] = useState("18:00");
  const [evtEnd, setEvtEnd] = useState("19:30");
  const [evtTitle, setEvtTitle] = useState("");
  const [evtCategory, setEvtCategory] = useState<CalendarCategory>("veron");
  const [evtVisibility, setEvtVisibility] = useState<CalendarVisibility>("public");
  const [evtNotes, setEvtNotes] = useState("");
  const [isSavingEvent, setIsSavingEvent] = useState(false);

  // Bookings tab state
  const [bookingFilter, setBookingFilter] = useState<"all" | BookingStatus>("all");

  // Availability Settings tab state
  const [headlineEn, setHeadlineEn] = useState("");
  const [headlineVi, setHeadlineVi] = useState("");
  const [workStart, setWorkStart] = useState("09:00");
  const [workEnd, setWorkEnd] = useState("21:00");
  const [slotDuration, setSlotDuration] = useState(60);
  const [slots, setSlots] = useState<string[]>([]);
  const [newSlotInput, setNewSlotInput] = useState("20:00");

  const syncSettingsFields = useCallback((data: CalendarStoreData) => {
    setHeadlineEn(data.settings.statusHeadlineEn);
    setHeadlineVi(data.settings.statusHeadlineVi);
    setWorkStart(data.settings.workingHoursStart);
    setWorkEnd(data.settings.workingHoursEnd);
    setSlotDuration(data.settings.slotDurationMin);
    setSlots(data.settings.defaultAvailableSlots);
  }, []);

  const loadAllStores = useCallback(async () => {
    const [calRes, studioRes, astRes] = await Promise.all([
      fetch("/api/calendar?scope=admin", { cache: "no-store" }),
      fetch("/api/studio?scope=admin", { cache: "no-store" }),
      fetch("/api/assistant/status?scope=admin", { cache: "no-store" }),
    ]);
    if (calRes.status === 401 || studioRes.status === 401 || astRes.status === 401) {
      router.replace("/admin/login?next=/admin");
      return;
    }
    if (calRes.ok) {
      const calData = (await calRes.json()) as CalendarStoreData;
      setStore(calData);
      syncSettingsFields(calData);
    }
    if (studioRes.ok) {
      const stData = (await studioRes.json()) as StudioStoreData & { health?: StudioHealth };
      setStudioStore(stData);
    }
    if (astRes.ok) {
      const astData = (await astRes.json()) as {
        config: StudioAssistantConfig;
        env: AdminAssistantEnvStatus;
        telemetry: TaiTelemetrySnapshot;
      };
      setAssistantMeta(astData);
    }
    }, [syncSettingsFields, router]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/calendar?scope=admin", { cache: "no-store" }),
      fetch("/api/studio?scope=admin", { cache: "no-store" }),
      fetch("/api/assistant/status?scope=admin", { cache: "no-store" }),
      fetch("/api/admin/session", { cache: "no-store" }),
    ])
      .then(async ([calRes, stRes, astRes, sessRes]) => {
        if (calRes.status === 401 || stRes.status === 401 || astRes.status === 401) {
          router.replace("/admin/login?next=/admin");
          return;
        }
        const [calData, stData, astData, sessData] = await Promise.all([
          calRes.ok ? calRes.json() : null,
          stRes.ok ? stRes.json() : null,
          astRes.ok ? astRes.json() : null,
          sessRes.ok ? (sessRes.json() as Promise<{ mode?: "token" | "local-dev" | "locked" }>) : null,
        ]);
        if (cancelled) return;
        if (sessData?.mode) {
          setAuthMode(sessData.mode);
        }
        if (calData) {
          setStore(calData as CalendarStoreData);
          syncSettingsFields(calData as CalendarStoreData);
        }
        if (stData) {
          setStudioStore(stData as StudioStoreData & { health?: StudioHealth });
        }
        if (astData) {
          setAssistantMeta(
            astData as {
              config: StudioAssistantConfig;
              env: AdminAssistantEnvStatus;
              telemetry: TaiTelemetrySnapshot;
            }
          );
        }
      })
      .catch(() => {});

    const syncTheme = () => {
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        globalSearchRef.current?.focus();
      } else if (e.key === "Escape") {
        setNotifOpen(false);
        setGlobalSearch("");
      }
    };

    queueMicrotask(syncTheme);
    window.addEventListener("thinkai:theme-changed", syncTheme);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener("thinkai:theme-changed", syncTheme);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [syncSettingsFields, router]);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3200);
  };

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("thinkai:theme-sweep-start", {
        detail: {
          targetTheme: theme === "light" ? "dark" : "light",
          logoX: rect.left + rect.width / 2,
          logoY: rect.top + rect.height / 2,
        },
      })
    );
  };

  const patchSettings = async (patch: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/calendar", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      if (patch.action === "reset") {
        await fetch("/api/studio", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "reset" }),
        });
      }
      await loadAllStores();
      flashStatus(msg);
    }
  };

  const patchStudio = async (
    patch: {
      announcement?: StudioAnnouncement;
      profile?: StudioProfileConfig;
      assistant?: StudioAssistantConfig;
    },
    msg: string
  ) => {
    const res = await fetch("/api/studio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadAllStores();
      flashStatus(msg);
    }
  };

  const resetEventForm = () => {
    setEditingId(null);
    setEvtDate(getTodayInHcmc());
    setEvtStart("18:00");
    setEvtEnd("19:30");
    setEvtTitle("");
    setEvtCategory("veron");
    setEvtVisibility("public");
    setEvtNotes("");
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingEvent(true);
    try {
      const payload = {
        id: editingId ?? undefined,
        date: evtDate,
        startTime: evtStart,
        endTime: evtEnd,
        title: evtTitle,
        category: evtCategory,
        visibility: evtVisibility,
        notes: evtNotes,
      };
      const res = await fetch("/api/calendar/events", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await loadAllStores();
        flashStatus(editingId ? (isVi ? "Đã cập nhật lịch." : "Event updated.") : (isVi ? "Đã thêm lịch mới." : "Event created."));
        resetEventForm();
      }
    } finally {
      setIsSavingEvent(false);
    }
  };

  const handleEditClick = (evt: CalendarEvent) => {
    setEditingId(evt.id);
    setEvtDate(evt.date);
    setEvtStart(evt.startTime);
    setEvtEnd(evt.endTime);
    setEvtTitle(evt.title);
    setEvtCategory(evt.category);
    setEvtVisibility(evt.visibility);
    setEvtNotes(evt.notes ?? "");
    setActiveTab("schedule");
  };

  const handleDeleteEvent = async (id: string) => {
    const res = await fetch(`/api/calendar/events?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      await loadAllStores();
      if (editingId === id) resetEventForm();
      flashStatus(isVi ? "Đã xóa sự kiện." : "Event deleted.");
    }
  };

  const handleBookingStatus = async (id: string, status: BookingStatus) => {
    const res = await fetch("/api/calendar/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      await loadAllStores();
      flashStatus(isVi ? `Đã cập nhật trạng thái: ${status}` : `Booking marked as ${status}.`);
    } else {
      const err = (await res.json().catch(() => null)) as { error?: string } | null;
      flashStatus(err?.error ?? (isVi ? "Không thể cập nhật trạng thái." : "Could not update booking."));
    }
  };

  const handleDeleteBooking = async (id: string) => {
    const res = await fetch(`/api/calendar/bookings?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      await loadAllStores();
      flashStatus(isVi ? "Đã xóa yêu cầu đặt lịch." : "Booking deleted.");
    }
  };

  const handleExportBackup = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      calendar: store,
      studio: studioStore,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thinkai-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashStatus(isVi ? "Đã tải xuống bản sao lưu JSON." : "Full JSON backup downloaded.");
  };

  const filteredEvents = useMemo(() => {
    if (!store) return [];
    return [...store.events]
      .filter((evt) => (catFilter === "all" ? true : evt.category === catFilter))
      .filter((evt) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          evt.title.toLowerCase().includes(q) ||
          evt.date.includes(q) ||
          (evt.notes ?? "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  }, [store, catFilter, searchQuery]);

  const filteredBookings = useMemo(() => {
    if (!store) return [];
    return store.bookings.filter((b) => (bookingFilter === "all" ? true : b.status === bookingFilter));
  }, [store, bookingFilter]);

  const pendingCount = store?.bookings.filter((b) => b.status === "pending").length ?? 0;
  const newWaitlistCount = studioStore?.waitlist.filter((w) => w.status === "new").length ?? 0;
  const unreadNotifs = pendingCount + newWaitlistCount;

  const globalMatches = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; module: string; title: string; tab: AdminTab }> = [];
    for (const evt of store?.events ?? []) {
      if (evt.title.toLowerCase().includes(q) || evt.date.includes(q)) {
        results.push({ id: evt.id, module: "Schedule", title: `${evt.date} · ${evt.title}`, tab: "schedule" });
      }
    }
    for (const bkg of store?.bookings ?? []) {
      if (bkg.topic.toLowerCase().includes(q) || bkg.requesterName.toLowerCase().includes(q)) {
        results.push({ id: bkg.id, module: "Booking", title: `${bkg.requesterName} — ${bkg.topic}`, tab: "bookings" });
      }
    }
    for (const wl of studioStore?.waitlist ?? []) {
      if (wl.email.toLowerCase().includes(q) || wl.feature.toLowerCase().includes(q)) {
        results.push({ id: wl.id, module: "Waitlist", title: `${wl.email} (${wl.feature})`, tab: "waitlist" });
      }
    }
    return results.slice(0, 6);
  }, [globalSearch, store, studioStore]);

  const navGroups = useMemo(
    () => [
      {
        group: isVi ? "VẬN HÀNH" : "OPERATIONS",
        items: [
          {
            id: "overview" as const,
            icon: LayoutDashboard,
            label: isVi ? "Tổng quan" : "Overview",
            badge: null as number | null,
            badgeTone: "neutral" as const,
          },
          {
            id: "schedule" as const,
            icon: CalendarIcon,
            label: isVi ? "Quản lý Lịch" : "Schedule Manager",
            badge: store?.events.length ?? 0,
            badgeTone: "neutral" as const,
          },
          {
            id: "bookings" as const,
            icon: Users,
            label: isVi ? "Yêu cầu đặt lịch" : "Booking Requests",
            badge: pendingCount,
            badgeTone: pendingCount > 0 ? ("amber" as const) : ("neutral" as const),
          },
        ],
      },
      {
        group: isVi ? "KHÁCH HÀNG & TĂNG TRƯỞNG" : "CRM & GROWTH",
        items: [
          {
            id: "waitlist" as const,
            icon: Inbox,
            label: isVi ? "Đăng ký & Hộp thư" : "Waitlist & Inbox",
            badge: newWaitlistCount,
            badgeTone: newWaitlistCount > 0 ? ("accent" as const) : ("neutral" as const),
          },
          {
            id: "catalog" as const,
            icon: Layers,
            label: isVi ? "Danh mục Platform" : "Platform Catalog",
            badge: studioStore?.catalog.length ?? 0,
            badgeTone: "neutral" as const,
          },
        ],
      },
      {
        group: isVi ? "XUẤT BẢN" : "PUBLISHING",
        items: [
          {
            id: "cms" as const,
            icon: FileText,
            label: isVi ? "Nội dung & FAQ" : "Site CMS & FAQ",
            badge: studioStore?.faqs.filter((f) => f.visible).length ?? 0,
            badgeTone: "neutral" as const,
          },
        ],
      },
      {
        group: isVi ? "HỆ THỐNG" : "SYSTEM",
        items: [
          {
            id: "assistant" as const,
            icon: Cpu,
            label: "TAI Harness (AI)",
            badge: assistantMeta?.telemetry.totalRequests ?? 0,
            badgeTone: "neutral" as const,
          },
          {
            id: "settings" as const,
            icon: Settings2,
            label: isVi ? "Cấu hình" : "Availability Settings",
            badge: null as number | null,
            badgeTone: "neutral" as const,
          },
        ],
      },
    ],
    [
      isVi,
      store?.events.length,
      pendingCount,
      newWaitlistCount,
      studioStore?.catalog.length,
      studioStore?.faqs,
      assistantMeta?.telemetry.totalRequests,
    ]
  );

  const activeMeta = (() => {
    for (const grp of navGroups) {
      const found = grp.items.find((i) => i.id === activeTab);
      if (found) return { group: grp.group, label: found.label };
    }
    return { group: "OPERATIONS", label: "Overview" };
  })();

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="tai-studio-root min-h-screen bg-[#010103] text-white selection:bg-white selection:text-black flex">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Fixed / Collapsible Left ERP Sidebar (Nav-Sidebar) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen shrink-0 bg-[#07090e] border-r border-white/[0.08] flex flex-col justify-between transition-[width,transform] duration-200 ${
          sidebarCollapsed ? "w-[74px]" : "w-64"
        } ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="p-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.12] shrink-0 overflow-hidden">
              <Image
                src="/images/thinkai_studio_logo.png"
                alt="ThinkAI ERP"
                fill
                sizes="32px"
                data-tai-logo="true"
                className="object-contain p-1.5"
              />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-white truncate">
                  ThinkAI ERP
                </div>
                <div className="font-mono text-[10px] text-[#7dd3fc] truncate">
                  Veron · Studio HQ
                </div>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:inline-flex p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-neutral-400 hover:text-white cursor-pointer"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
          </button>
        </div>

        <nav
          role="tablist"
          aria-label="Admin sections"
          className="flex-1 overflow-y-auto p-3 space-y-5"
        >
          {navGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2.5 pb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                  {grp.group}
                </div>
              )}
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    title={item.label}
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#ededed] text-[#05070a]"
                        : "text-neutral-400 hover:text-white hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!sidebarCollapsed && item.badge !== null && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] tai-tabular ${
                          active
                            ? "bg-black/15 text-[#05070a]"
                            : item.badgeTone === "amber"
                              ? "bg-amber-500/15 text-amber-400"
                              : item.badgeTone === "accent"
                                ? "bg-[#2985b8]/15 text-[#7dd3fc]"
                                : "bg-white/[0.06] text-neutral-400"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/[0.08] space-y-2">
          {!sidebarCollapsed && (
            <div className="px-2.5 py-2 rounded-lg bg-[#090b10] border border-white/[0.06] space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-white font-bold truncate">Nguyễn Bình Minh</span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  LIVE
                </span>
              </div>
              <div className="font-mono text-[10px] text-neutral-400 truncate">
                AI Engineer · VERON · GMT+7
              </div>
            </div>
          )}
          <Link
            href="/#calendar"
            className="w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] font-mono text-[11px] font-bold text-neutral-300 hover:text-white transition-colors"
          >
            <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
            {!sidebarCollapsed && (
              <span className="inline-flex items-center gap-1">
                <span>{isVi ? "Xem lịch công khai" : "Public Site"}</span>
                {!isVi && <ArrowUpRight className="w-3 h-3 shrink-0" />}
              </span>
            )}
          </Link>
        </div>
      </aside>

      {/* Main ERP Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top ERP Utility Header (Top-Nav) */}
        <header
          data-erp-header=""
          className="sticky top-0 z-30 h-14 bg-[#050609]/95 border-b border-white/[0.08] px-4 sm:px-6 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open ERP navigation"
              className="lg:hidden p-1.5 rounded-lg bg-white/[0.05] border border-white/[0.1] text-neutral-300 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-[11px] text-neutral-400 truncate">
              <span className="text-neutral-500">ThinkAI ERP</span>
              <span>/</span>
              <span className="text-neutral-400">{activeMeta.group}</span>
              <span>/</span>
              <span className="text-white font-bold">{activeMeta.label}</span>
            </div>
            {authMode === "token" ? (
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300 shrink-0">
                PASSKEY AUTH · ACTIVE
              </span>
            ) : authMode === "local-dev" ? (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300 shrink-0">
                LOCAL TEST MODE · NO AUTH
              </span>
            ) : null}
          </div>

          {/* Center Global ERP Search with ⌘K */}
          <div className="relative hidden md:block w-72 lg:w-80">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={globalSearchRef}
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder={isVi ? "Tìm sự kiện, booking, lead..." : "Search events, bookings, leads..."}
              className="w-full pl-8 pr-11 py-1.5 rounded-lg bg-[#090b10] border border-white/[0.12] font-mono text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#38bdf8]"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-neutral-500 border border-white/[0.12] rounded px-1">
              ⌘K
            </kbd>
            {globalMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-10 rounded-xl bg-[#090b10] border border-white/[0.14] shadow-2xl p-1.5 space-y-1 z-50">
                {globalMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(m.tab);
                      setGlobalSearch("");
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-white/[0.06] text-left flex items-center justify-between gap-2 font-mono text-[11px] cursor-pointer"
                  >
                    <span className="text-white truncate">{m.title}</span>
                    <span className="text-[10px] text-[#7dd3fc] shrink-0">{m.module}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Quick Actions, Notifications, Theme & Language */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab("schedule");
                window.setTimeout(() => titleInputRef.current?.focus(), 60);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-[11px] font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isVi ? "Tạo lịch" : "New Block"}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative h-8 w-8 inline-flex items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 text-neutral-300 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#f97316] text-black font-mono text-[9px] font-bold flex items-center justify-center">
                    {unreadNotifs}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-10 w-64 rounded-xl bg-[#090b10] border border-white/[0.14] shadow-2xl p-3 space-y-2 z-50 font-mono text-[11px]">
                  <div className="font-bold text-white uppercase tracking-wider text-[10px]">
                    {isVi ? "Thông báo cần xử lý" : "Actionable Alerts"}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      setActiveTab("bookings");
                    }}
                    className="w-full p-2 rounded-lg bg-[#050609] hover:bg-white/[0.06] flex justify-between text-neutral-300 cursor-pointer"
                  >
                    <span>Pending Bookings</span>
                    <span className="text-amber-400 font-bold">{pendingCount}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      setActiveTab("waitlist");
                    }}
                    className="w-full p-2 rounded-lg bg-[#050609] hover:bg-white/[0.06] flex justify-between text-neutral-300 cursor-pointer"
                  >
                    <span>New Waitlist Leads</span>
                    <span className="text-[#7dd3fc] font-bold">{newWaitlistCount}</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void loadAllStores().then(() => flashStatus(isVi ? "Đã đồng bộ dữ liệu." : "Synced latest data."))}
              aria-label="Sync stores"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 text-neutral-300 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleThemeToggle}
              aria-label="Toggle Light/Dark Mode"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 text-neutral-300 cursor-pointer"
            >
              {theme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-mono font-bold text-neutral-300 cursor-pointer"
            >
              {language === "en" ? "VI" : "EN"}
            </button>
            {authMode === "token" && (
              <button
                type="button"
                data-testid="admin-logout-btn"
                onClick={() => {
                  void fetch("/api/admin/session", { method: "DELETE" }).finally(() => {
                    router.push("/admin/login");
                  });
                }}
                aria-label={isVi ? "Đăng xuất Admin" : "Sign out"}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-mono font-bold text-red-300 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isVi ? "Thoát" : "Sign out"}</span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable ERP Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] w-full mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {activeMeta.label}
              </h1>
              <p className="font-mono text-[11px] text-neutral-400 mt-0.5">
                {isVi
                  ? "ThinkAI Studio ERP · Quản lý vận hành, lịch trình, waitlist & nội dung trực tiếp"
                  : "ThinkAI Studio ERP · Unified operations, schedule, CRM waitlist, and live CMS"}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              {statusMessage && (
                <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 font-mono text-xs text-emerald-400">
                  {statusMessage}
                </span>
              )}
              <span className="hidden sm:inline-flex px-2.5 py-1 rounded-lg bg-[#090b10] border border-white/[0.08] font-mono text-[11px] text-neutral-400">
                Asia/Ho_Chi_Minh · GMT+7
              </span>
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090b10] border border-white/[0.1] hover:border-[#38bdf8] font-mono text-[11px] text-neutral-300 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>JSON</span>
              </button>
            </div>
          </div>

          {/* TAB 0: OVERVIEW */}
          {activeTab === "overview" && (
            <AdminOverviewTab
              isVi={isVi}
              calendarStore={store}
              studioStore={studioStore}
              onNavigateTab={(t) => setActiveTab(t)}
              onBookingStatus={handleBookingStatus}
              onToggleAnnouncement={async () => {
                if (!studioStore) return;
                await patchStudio(
                  { announcement: { ...studioStore.announcement, enabled: !studioStore.announcement.enabled } },
                  !studioStore.announcement.enabled ? "Announcement enabled." : "Announcement hidden."
                );
              }}
              onToggleCalendarVisible={async () => {
                if (!store) return;
                await patchSettings(
                  { sectionVisible: !store.settings.sectionVisible },
                  !store.settings.sectionVisible ? "Calendar enabled on Home." : "Calendar hidden on Home."
                );
              }}
              onToggleAcceptingBookings={async () => {
                if (!store) return;
                await patchSettings(
                  { acceptingBookings: !store.settings.acceptingBookings },
                  !store.settings.acceptingBookings ? "Bookings opened." : "Bookings paused."
                );
              }}
              onToggleAcceptingProjects={async () => {
                if (!studioStore) return;
                await patchStudio(
                  { profile: { ...studioStore.profile, acceptingProjects: !studioStore.profile.acceptingProjects } },
                  !studioStore.profile.acceptingProjects ? "Marked Open for Projects." : "Marked At Capacity."
                );
              }}
            />
          )}

          {/* TAB 1: SCHEDULE MANAGER (Unified ERP Table + Create/Edit Form) */}
          {activeTab === "schedule" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleSaveEvent}
                className="tai-surface-card lg:col-span-4 rounded-xl bg-[#090b10] border border-white/[0.08] p-5 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                    {editingId
                      ? isVi ? "Chỉnh sửa sự kiện" : "Edit Schedule Block"
                      : isVi ? "Thêm hoạt động mới" : "Add Schedule Block"}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetEventForm}
                      className="font-mono text-[11px] text-neutral-400 hover:text-white cursor-pointer"
                    >
                      {isVi ? "Hủy sửa" : "Cancel"}
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block font-mono text-[11px] text-neutral-400 mb-1">
                      {isVi ? "Ngày *" : "Date *"}
                    </label>
                    <input
                      type="date"
                      required
                      value={evtDate}
                      onChange={(e) => setEvtDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[11px] text-neutral-400 mb-1">
                        {isVi ? "Bắt đầu *" : "Start *"}
                      </label>
                      <input
                        type="time"
                        required
                        value={evtStart}
                        onChange={(e) => setEvtStart(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] text-neutral-400 mb-1">
                        {isVi ? "Kết thúc *" : "End *"}
                      </label>
                      <input
                        type="time"
                        required
                        value={evtEnd}
                        onChange={(e) => setEvtEnd(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] text-neutral-400 mb-1">
                      {isVi ? "Tiêu đề hoạt động *" : "Title / What you are doing *"}
                    </label>
                    <input
                      ref={titleInputRef}
                      type="text"
                      required
                      placeholder={isVi ? "VD: Veron Group — Triển khai K3s" : "e.g. Veron Group — AI Cluster Deploy"}
                      value={evtTitle}
                      onChange={(e) => setEvtTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white placeholder:text-neutral-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[11px] text-neutral-400 mb-1">
                        {isVi ? "Phân loại" : "Category"}
                      </label>
                      <select
                        value={evtCategory}
                        onChange={(e) => setEvtCategory(e.target.value as CalendarCategory)}
                        className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                      >
                        <option value="veron">Veron Group</option>
                        <option value="work">Engineering / Work</option>
                        <option value="focus">Focus Block</option>
                        <option value="available">Open Hours</option>
                        <option value="meeting">Meeting</option>
                        <option value="booked">Booked</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] text-neutral-400 mb-1">
                        {isVi ? "Hiển thị" : "Visibility"}
                      </label>
                      <select
                        value={evtVisibility}
                        onChange={(e) => setEvtVisibility(e.target.value as CalendarVisibility)}
                        className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                      >
                        <option value="public">{isVi ? "Công khai chi tiết" : "Public Detail"}</option>
                        <option value="busy-only">{isVi ? "Chỉ báo Bận (ẩn tên)" : "Busy-Only (Mask Title)"}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] text-neutral-400 mb-1">
                      {isVi ? "Ghi chú" : "Notes"}
                    </label>
                    <textarea
                      rows={2}
                      value={evtNotes}
                      onChange={(e) => setEvtNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingEvent}
                    className="w-full py-2.5 rounded-xl bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {editingId
                        ? isVi ? "Lưu cập nhật" : "Save Changes"
                        : isVi ? "Thêm vào lịch công khai" : "Publish to Calendar"}
                    </span>
                  </button>
                </div>
              </form>

              <div className="tai-surface-card lg:col-span-8 rounded-xl bg-[#090b10] border border-white/[0.08] overflow-hidden">
                <div className="p-4 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["all", "veron", "work", "focus", "available", "booked"] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCatFilter(cat)}
                        className={`px-2.5 py-1 rounded-lg font-mono text-[10px] uppercase font-bold cursor-pointer transition-colors ${
                          catFilter === cat ? "bg-[#ededed] text-[#05070a]" : "bg-white/[0.04] text-neutral-400 hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      placeholder={isVi ? "Tìm theo tên/ngày..." : "Search title/date..."}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 rounded-lg bg-[#050609] border border-white/[0.1] font-mono text-xs text-white placeholder:text-neutral-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                  <table className="w-full text-left border-collapse font-mono text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] bg-[#050609] text-[10px] uppercase tracking-wider text-neutral-400">
                        <th className="py-3 px-4">Slot</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Title</th>
                        <th className="py-3 px-4">Visibility</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEvents.map((evt) => (
                        <tr key={evt.id} className="border-b border-white/[0.05] hover:bg-white/[0.02]">
                          <td className="py-3 px-4 text-[#7dd3fc] font-bold whitespace-nowrap tai-tabular">
                            {evt.date} · {evt.startTime}–{evt.endTime}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.1] text-[10px] uppercase text-neutral-300">
                              {evt.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-sans text-sm font-semibold text-white">
                            {evt.title}
                            {evt.notes && <div className="font-mono text-[11px] font-normal text-neutral-400 mt-0.5">{evt.notes}</div>}
                          </td>
                          <td className="py-3 px-4 text-neutral-400 whitespace-nowrap text-[11px]">
                            {evt.visibility}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditClick(evt)}
                                aria-label={`Edit ${evt.title}`}
                                className="p-1.5 rounded bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-neutral-300 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteEvent(evt.id)}
                                aria-label={`Delete ${evt.title}`}
                                className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BOOKING REQUESTS (ERP Data Table) */}
          {activeTab === "bookings" && (
            <div className="tai-surface-card rounded-xl bg-[#090b10] border border-white/[0.08] overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-wrap items-center gap-2">
                {(["all", "pending", "approved", "declined", "cancelled"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBookingFilter(st)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-[11px] uppercase font-bold cursor-pointer ${
                      bookingFilter === st ? "bg-[#ededed] text-[#05070a]" : "bg-white/[0.04] text-neutral-400 hover:text-white"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-mono text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-[#050609] text-[10px] uppercase tracking-wider text-neutral-400">
                      <th className="py-3 px-4">Slot</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Requester</th>
                      <th className="py-3 px-4">Topic</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 px-4 text-center text-neutral-400">
                          {isVi ? "Chưa có yêu cầu đặt lịch nào." : "No booking requests in this filter."}
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((bkg) => (
                        <tr
                          key={bkg.id}
                          data-booking-row={bkg.id}
                          className="border-b border-white/[0.05] hover:bg-white/[0.02]"
                        >
                          <td className="py-3.5 px-4 text-[#7dd3fc] font-bold whitespace-nowrap tai-tabular">
                            {bkg.date} · {bkg.startTime}–{bkg.endTime}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${
                                bkg.status === "approved"
                                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                  : bkg.status === "pending"
                                    ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                    : "bg-white/[0.05] text-neutral-400 border-white/[0.1]"
                              }`}
                            >
                              {bkg.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="text-neutral-200 font-semibold">{bkg.requesterName}</div>
                            <a href={`mailto:${bkg.requesterEmail}`} className="text-[11px] text-[#7dd3fc] hover:underline">
                              {bkg.requesterEmail}
                            </a>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-sans text-sm font-bold text-white">{bkg.topic}</div>
                            {bkg.notes && <div className="text-[11px] text-neutral-400 mt-0.5">{bkg.notes}</div>}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleBookingStatus(bkg.id, "approved")}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[11px] font-bold text-emerald-400 cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>{isVi ? "Duyệt" : "Approve"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleBookingStatus(bkg.id, "declined")}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.12] text-[11px] font-bold text-neutral-300 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                                <span>{isVi ? "Từ chối" : "Decline"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteBooking(bkg.id)}
                                className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-400 cursor-pointer"
                                aria-label="Delete booking"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
          )}

          {/* TAB 3: WAITLIST & INBOX */}
          {activeTab === "waitlist" && (
            <AdminWaitlistTab
              isVi={isVi}
              waitlist={studioStore?.waitlist ?? []}
              onUpdateStatus={async (id: string, status: WaitlistStatus) => {
                const res = await fetch("/api/waitlist", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id, status }),
                });
                if (res.ok) {
                  await loadAllStores();
                  flashStatus(`Waitlist marked ${status}.`);
                }
              }}
              onDelete={async (id: string) => {
                const res = await fetch(`/api/waitlist?id=${encodeURIComponent(id)}`, { method: "DELETE" });
                if (res.ok) {
                  await loadAllStores();
                  flashStatus("Waitlist entry removed.");
                }
              }}
            />
          )}

          {/* TAB 4: SITE CMS & FAQ */}
          {activeTab === "cms" && studioStore && (
            <AdminContentTab
              key={studioStore.auditLog[0]?.id ?? "cms"}
              isVi={isVi}
              announcement={studioStore.announcement}
              profile={studioStore.profile}
              faqs={studioStore.faqs}
              onSaveStudio={async (patch) => {
                await patchStudio(patch, isVi ? "Đã lưu nội dung Studio." : "Studio content saved.");
              }}
              onCreateFaq={async (faq) => {
                const res = await fetch("/api/studio/faqs", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(faq),
                });
                if (res.ok) {
                  await loadAllStores();
                  flashStatus(isVi ? "Đã thêm FAQ mới." : "FAQ added.");
                }
              }}
              onToggleFaqVisible={async (faq: StudioFaqItem) => {
                const res = await fetch("/api/studio/faqs", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: faq.id, visible: !faq.visible }),
                });
                if (res.ok) {
                  await loadAllStores();
                  flashStatus(isVi ? "Đã cập nhật hiển thị FAQ." : "FAQ visibility updated.");
                }
              }}
              onDeleteFaq={async (id: string) => {
                const res = await fetch(`/api/studio/faqs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
                if (res.ok) {
                  await loadAllStores();
                  flashStatus(isVi ? "Đã xóa FAQ." : "FAQ deleted.");
                }
              }}
            />
          )}

          {/* TAB 5: PLATFORM CATALOG */}
          {activeTab === "catalog" && (
            <AdminCatalogTab
              isVi={isVi}
              catalog={studioStore?.catalog ?? []}
              onCreateItem={async (item: Omit<StudioCatalogItem, "id" | "createdAt">) => {
                const res = await fetch("/api/studio/catalog", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(item),
                });
                if (res.ok) {
                  await loadAllStores();
                  flashStatus(isVi ? "Đã thêm mục Catalog." : "Catalog item published.");
                }
              }}
              onUpdateStatus={async (id: string, status: CatalogStatus) => {
                const res = await fetch("/api/studio/catalog", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id, status }),
                });
                if (res.ok) {
                  await loadAllStores();
                  flashStatus(`Updated status -> ${status}.`);
                }
              }}
              onDeleteItem={async (id: string) => {
                const res = await fetch(`/api/studio/catalog?id=${encodeURIComponent(id)}`, { method: "DELETE" });
                if (res.ok) {
                  await loadAllStores();
                  flashStatus(isVi ? "Đã xóa mục Catalog." : "Catalog item deleted.");
                }
              }}
            />
          )}

          {/* TAB 6: TAI HARNESS (AI) */}
          {activeTab === "assistant" && assistantMeta && (
            <AdminAssistantTab
              isVi={isVi}
              config={assistantMeta.config}
              envStatus={assistantMeta.env}
              telemetry={assistantMeta.telemetry}
              onSaveConfig={async (astPatch) => {
                await patchStudio(
                  { assistant: astPatch },
                  isVi ? "Đã lưu cấu hình TAI Harness." : "TAI Harness configuration saved."
                );
              }}
              onRefreshTelemetry={loadAllStores}
            />
          )}

          {/* TAB 7: AVAILABILITY SETTINGS & BACKUP */}
          {activeTab === "settings" && (
            <div className="tai-surface-card rounded-xl bg-[#090b10] border border-white/[0.08] p-6 space-y-6 max-w-3xl">
              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-xs text-neutral-400 mb-1.5">Status Headline (EN)</label>
                  <input
                    type="text"
                    value={headlineEn}
                    onChange={(e) => setHeadlineEn(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-neutral-400 mb-1.5">Status Headline (VI)</label>
                  <input
                    type="text"
                    value={headlineVi}
                    onChange={(e) => setHeadlineVi(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-mono text-xs text-neutral-400 mb-1.5">Working Start</label>
                    <input
                      type="time"
                      value={workStart}
                      onChange={(e) => setWorkStart(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-neutral-400 mb-1.5">Working End</label>
                    <input
                      type="time"
                      value={workEnd}
                      onChange={(e) => setWorkEnd(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-neutral-400 mb-1.5">Slot Duration (min)</label>
                    <select
                      value={slotDuration}
                      onChange={(e) => setSlotDuration(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                    >
                      <option value={30}>30 min</option>
                      <option value={45}>45 min</option>
                      <option value={60}>60 min</option>
                      <option value={90}>90 min</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <label className="block font-mono text-xs text-neutral-400">
                    {isVi ? "Các khung giờ mở đặt mặc định" : "Default Bookable Time Slots"}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {slots.map((slot) => (
                      <span
                        key={slot}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                      >
                        <span>{slot}</span>
                        <button
                          type="button"
                          onClick={() => setSlots((prev) => prev.filter((s) => s !== slot))}
                          className="text-neutral-400 hover:text-red-400 cursor-pointer"
                          aria-label={`Remove slot ${slot}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="time"
                      value={newSlotInput}
                      onChange={(e) => setNewSlotInput(e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!slots.includes(newSlotInput)) {
                          setSlots((prev) => [...prev, newSlotInput].sort());
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-xs font-bold text-white cursor-pointer"
                    >
                      + Add Slot
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      void patchSettings(
                        { action: "reset" },
                        isVi ? "Đã khôi phục dữ liệu mẫu." : "Demo schedule restored."
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.12] font-mono text-xs font-bold text-neutral-300 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isVi ? "Khôi phục dữ liệu mẫu" : "Reset Demo Data"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.12] font-mono text-xs font-bold text-neutral-300 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isVi ? "Xuất Backup JSON" : "Export Backup JSON"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    void patchSettings(
                      {
                        statusHeadlineEn: headlineEn,
                        statusHeadlineVi: headlineVi,
                        workingHoursStart: workStart,
                        workingHoursEnd: workEnd,
                        slotDurationMin: slotDuration,
                        defaultAvailableSlots: slots,
                      },
                      isVi ? "Đã lưu cấu hình lịch." : "Settings saved."
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold cursor-pointer"
                >
                  {isVi ? "Lưu cấu hình" : "Save Settings"}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

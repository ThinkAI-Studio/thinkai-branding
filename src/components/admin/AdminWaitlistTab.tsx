"use client";

import React, { useMemo, useState } from "react";
import { Download, Mail, Search, Trash2 } from "@/components/tai-ui/icons";
import type { WaitlistEntry, WaitlistStatus } from "@/lib/studio-store";

interface AdminWaitlistTabProps {
  isVi: boolean;
  waitlist: WaitlistEntry[];
  onUpdateStatus: (id: string, status: WaitlistStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function escapeCsvCell(val: string): string {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}

export function AdminWaitlistTab({
  isVi,
  waitlist,
  onUpdateStatus,
  onDelete,
}: AdminWaitlistTabProps) {
  const [filter, setFilter] = useState<"all" | WaitlistStatus>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return waitlist.filter((w) => {
      if (filter !== "all" && w.status !== filter) return false;
      if (!q) return true;
      return (
        w.email.toLowerCase().includes(q) ||
        w.feature.toLowerCase().includes(q) ||
        (w.name?.toLowerCase().includes(q) ?? false) ||
        (w.note?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [waitlist, filter, query]);

  const handleExportCsv = () => {
    const header = ["id", "email", "name", "feature", "status", "note", "createdAt"];
    const rows = filtered.map((w) =>
      [w.id, w.email, w.name ?? "", w.feature, w.status, w.note ?? "", w.createdAt]
        .map(escapeCsvCell)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thinkai-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="tai-surface-card rounded-xl bg-[#090b10] border border-white/[0.08] overflow-hidden">
      {/* ERP Filter Bar */}
      <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "new", "contacted", "archived"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] uppercase border cursor-pointer transition-colors ${
                filter === st
                  ? "bg-white text-black border-white font-bold"
                  : "bg-[#050609] text-neutral-300 border-white/[0.1] hover:border-white/[0.25]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder={isVi ? "Tìm email, tính năng..." : "Search email, feature..."}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] font-mono text-xs text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Dense ERP Waitlist Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] bg-[#050609] text-[10px] uppercase tracking-wider text-neutral-400">
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Email / Contact</th>
              <th className="py-3 px-4">Feature Requested</th>
              <th className="py-3 px-4">Created</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-neutral-500">
                  {isVi ? "Chưa có đăng ký waitlist nào khớp bộ lọc." : "No waitlist entries match this filter."}
                </td>
              </tr>
            ) : (
              filtered.map((entry) => (
                <tr key={entry.id} className="border-b border-white/[0.05] hover:bg-white/[0.02]">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        entry.status === "new"
                          ? "bg-[#38bdf8]/15 text-[#7dd3fc] border border-[#38bdf8]/35"
                          : entry.status === "contacted"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/35"
                            : "bg-white/[0.05] text-neutral-400 border border-white/[0.12]"
                      }`}
                    >
                      {entry.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <Mail className="w-3.5 h-3.5 text-[#7dd3fc] shrink-0" />
                      <span>{entry.email}</span>
                    </div>
                    {entry.note && <div className="text-[11px] text-neutral-400 mt-0.5">{entry.note}</div>}
                  </td>
                  <td className="py-3 px-4 text-neutral-200">{entry.feature}</td>
                  <td className="py-3 px-4 text-neutral-400 whitespace-nowrap tai-tabular">
                    {entry.createdAt.slice(0, 16).replace("T", " ")}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {entry.status !== "contacted" && (
                        <button
                          type="button"
                          onClick={() => void onUpdateStatus(entry.id, "contacted")}
                          className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-[10px] font-bold text-emerald-300 cursor-pointer"
                        >
                          {isVi ? "Đã liên hệ" : "Contacted"}
                        </button>
                      )}
                      {entry.status !== "archived" && (
                        <button
                          type="button"
                          onClick={() => void onUpdateStatus(entry.id, "archived")}
                          className="px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-[10px] text-neutral-300 cursor-pointer"
                        >
                          {isVi ? "Lưu trữ" : "Archive"}
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Delete waitlist entry"
                        onClick={() => void onDelete(entry.id)}
                        className="p-1.5 rounded bg-white/[0.05] hover:bg-red-500/20 text-neutral-300 hover:text-red-300 cursor-pointer"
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
  );
}

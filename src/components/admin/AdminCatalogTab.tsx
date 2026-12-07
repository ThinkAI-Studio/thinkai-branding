"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "@/components/tai-ui/icons";
import type { CatalogModule, CatalogStatus, StudioCatalogItem } from "@/lib/studio-store";

interface AdminCatalogTabProps {
  isVi: boolean;
  catalog: StudioCatalogItem[];
  onCreateItem: (item: Omit<StudioCatalogItem, "id" | "createdAt">) => Promise<void>;
  onUpdateStatus: (id: string, status: CatalogStatus) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

export function AdminCatalogTab({
  isVi,
  catalog,
  onCreateItem,
  onUpdateStatus,
  onDeleteItem,
}: AdminCatalogTabProps) {
  const [moduleFilter, setModuleFilter] = useState<"all" | CatalogModule>("all");
  const [mod, setMod] = useState<CatalogModule>("vault");
  const [status, setStatus] = useState<CatalogStatus>("coming-soon");
  const [titleEn, setTitleEn] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [badge, setBadge] = useState("VAULT");
  const [priceLabel, setPriceLabel] = useState("Early Access");

  const filtered = useMemo(
    () => catalog.filter((c) => moduleFilter === "all" || c.module === moduleFilter),
    [catalog, moduleFilter]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() || !summaryEn.trim()) return;
    await onCreateItem({
      module: mod,
      titleEn: titleEn.trim(),
      titleVi: titleEn.trim(),
      summaryEn: summaryEn.trim(),
      summaryVi: summaryEn.trim(),
      status,
      badge: badge.trim() || mod.toUpperCase(),
      priceLabel: priceLabel.trim() || undefined,
      featured: true,
    });
    setTitleEn("");
    setSummaryEn("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="tai-surface-card lg:col-span-4 rounded-xl bg-[#090b10] border border-white/[0.08] p-5 space-y-4"
      >
        <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
          {isVi ? "Thêm sản phẩm / khóa học / gói" : "Add Platform Catalog Item"}
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <select
            value={mod}
            onChange={(e) => setMod(e.target.value as CatalogModule)}
            className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
          >
            <option value="vault">Vault</option>
            <option value="courses">Courses</option>
            <option value="pricing">Pricing</option>
            <option value="community">Community</option>
            <option value="affiliates">Affiliates</option>
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as CatalogStatus)}
            className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
          >
            <option value="coming-soon">Coming Soon</option>
            <option value="early-access">Early Access</option>
            <option value="live">Live</option>
          </select>
        </div>

        <input
          type="text"
          required
          placeholder="Title *"
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
        />
        <textarea
          rows={2}
          required
          placeholder="Summary *"
          value={summaryEn}
          onChange={(e) => setSummaryEn(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Badge (e.g. SKILL.MD)"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
          />
          <input
            type="text"
            placeholder="Tier / Price label"
            value={priceLabel}
            onChange={(e) => setPriceLabel(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold uppercase cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isVi ? "Thêm vào Catalog" : "Publish Catalog Item"}</span>
        </button>
      </form>

      <div className="tai-surface-card lg:col-span-8 rounded-xl bg-[#090b10] border border-white/[0.08] overflow-hidden">
        <div className="p-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "vault", "courses", "pricing", "community", "affiliates"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModuleFilter(m)}
                className={`px-2.5 py-1 rounded-lg font-mono text-[11px] uppercase border cursor-pointer ${
                  moduleFilter === m
                    ? "bg-white text-black border-white font-bold"
                    : "bg-[#050609] text-neutral-400 border-white/[0.1]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <span className="font-mono text-[11px] text-neutral-500">{filtered.length} items</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#050609] text-[10px] uppercase tracking-wider text-neutral-400">
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Item / Summary</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-white/[0.05] hover:bg-white/[0.02]">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-[#2985b8]/15 text-[#7dd3fc] border border-[#38bdf8]/30 text-[10px] font-bold uppercase">
                      {item.module}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-sans text-sm font-semibold text-white">
                      {isVi ? item.titleVi : item.titleEn}
                    </div>
                    <div className="text-[11px] text-neutral-400 mt-0.5">
                      {isVi ? item.summaryVi : item.summaryEn}
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <select
                      aria-label="Catalog item status"
                      value={item.status}
                      onChange={(e) => void onUpdateStatus(item.id, e.target.value as CatalogStatus)}
                      className="px-2.5 py-1 rounded-lg bg-[#050609] border border-white/[0.12] font-mono text-[11px] text-white"
                    >
                      <option value="coming-soon">coming-soon</option>
                      <option value="early-access">early-access</option>
                      <option value="live">live</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void onDeleteItem(item.id)}
                      aria-label="Delete catalog item"
                      className="p-1.5 rounded bg-white/[0.05] hover:bg-red-500/20 text-neutral-300 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Plus, Trash2 } from "@/components/tai-ui/icons";
import type { StudioAnnouncement, StudioFaqItem, StudioProfileConfig } from "@/lib/studio-store";

interface AdminContentTabProps {
  isVi: boolean;
  announcement: StudioAnnouncement;
  profile: StudioProfileConfig;
  faqs: StudioFaqItem[];
  onSaveStudio: (patch: { announcement?: StudioAnnouncement; profile?: StudioProfileConfig }) => Promise<void>;
  onCreateFaq: (faq: Omit<StudioFaqItem, "id">) => Promise<void>;
  onToggleFaqVisible: (faq: StudioFaqItem) => Promise<void>;
  onDeleteFaq: (id: string) => Promise<void>;
}

export function AdminContentTab({
  isVi,
  announcement: initialAnn,
  profile: initialProfile,
  faqs,
  onSaveStudio,
  onCreateFaq,
  onToggleFaqVisible,
  onDeleteFaq,
}: AdminContentTabProps) {
  const [ann, setAnn] = useState<StudioAnnouncement>(initialAnn);
  const [prof, setProf] = useState<StudioProfileConfig>(initialProfile);
  const [qEn, setQEn] = useState("");
  const [qVi, setQVi] = useState("");
  const [aEn, setAEn] = useState("");
  const [aVi, setAVi] = useState("");

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qEn.trim() || !aEn.trim()) return;
    await onCreateFaq({
      questionEn: qEn.trim(),
      questionVi: qVi.trim() || qEn.trim(),
      answerEn: aEn.trim(),
      answerVi: aVi.trim() || aEn.trim(),
      visible: true,
    });
    setQEn("");
    setQVi("");
    setAEn("");
    setAVi("");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Announcement Banner Editor */}
        <div className="lg:col-span-6 rounded-xl bg-[#090b10] border border-white/[0.08] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              {isVi ? "Banner thông báo toàn trang" : "Site Announcement Banner"}
            </h2>
            <button
              type="button"
              onClick={() => setAnn((p) => ({ ...p, enabled: !p.enabled }))}
              className={`px-2.5 py-1 rounded font-mono text-[10px] font-bold uppercase cursor-pointer ${
                ann.enabled
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/35"
                  : "bg-white/[0.05] text-neutral-400 border border-white/[0.1]"
              }`}
            >
              {ann.enabled ? "ENABLED" : "DISABLED"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Badge EN"
              value={ann.badgeEn}
              onChange={(e) => setAnn((p) => ({ ...p, badgeEn: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
            />
            <input
              type="text"
              placeholder="Badge VI"
              value={ann.badgeVi}
              onChange={(e) => setAnn((p) => ({ ...p, badgeVi: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
            />
          </div>

          <input
            type="text"
            placeholder="Announcement text (EN)"
            value={ann.textEn}
            onChange={(e) => setAnn((p) => ({ ...p, textEn: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
          />
          <input
            type="text"
            placeholder="Nội dung thông báo (VI)"
            value={ann.textVi}
            onChange={(e) => setAnn((p) => ({ ...p, textVi: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
          />
          <input
            type="text"
            placeholder="Target link (e.g. /#calendar)"
            value={ann.href}
            onChange={(e) => setAnn((p) => ({ ...p, href: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
          />

          <button
            type="button"
            onClick={() => void onSaveStudio({ announcement: ann })}
            className="w-full py-2.5 rounded-xl bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold uppercase cursor-pointer"
          >
            {isVi ? "Lưu Banner" : "Save Announcement"}
          </button>
        </div>

        {/* Studio Profile Editor */}
        <div className="lg:col-span-6 rounded-xl bg-[#090b10] border border-white/[0.08] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              {isVi ? "Hồ sơ & Trạng thái Studio" : "Studio Profile & Identity"}
            </h2>
            <button
              type="button"
              onClick={() => setProf((p) => ({ ...p, acceptingProjects: !p.acceptingProjects }))}
              className={`px-2.5 py-1 rounded font-mono text-[10px] font-bold uppercase cursor-pointer ${
                prof.acceptingProjects
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/35"
                  : "bg-amber-500/20 text-amber-300 border border-amber-500/35"
              }`}
            >
              {prof.acceptingProjects ? "OPEN FOR WORK" : "AT CAPACITY"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Full Name"
              value={prof.name}
              onChange={(e) => setProf((p) => ({ ...p, name: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
            />
            <input
              type="email"
              placeholder="Contact Email"
              value={prof.email}
              onChange={(e) => setProf((p) => ({ ...p, email: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
            />
            <input
              type="text"
              placeholder="Company"
              value={prof.company}
              onChange={(e) => setProf((p) => ({ ...p, company: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
            />
            <input
              type="text"
              placeholder="Tenure"
              value={prof.tenure}
              onChange={(e) => setProf((p) => ({ ...p, tenure: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-[#050609] border border-white/[0.12] text-xs font-mono text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => void onSaveStudio({ profile: prof })}
            className="w-full py-2.5 rounded-xl bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold uppercase cursor-pointer"
          >
            {isVi ? "Lưu Hồ Sơ" : "Save Profile Config"}
          </button>
        </div>
      </div>

      {/* Live FAQ Manager */}
      <div className="rounded-xl bg-[#090b10] border border-white/[0.08] p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
            {isVi ? "Quản lý FAQ trang chủ (Đồng bộ trực tiếp)" : "Live Homepage FAQ Manager"}
          </h2>
          <span className="font-mono text-[11px] text-neutral-400">{faqs.length} items</span>
        </div>

        <form onSubmit={handleAddFaq} className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-xl bg-[#050609] border border-white/[0.08]">
          <input
            type="text"
            required
            placeholder="Question (EN) *"
            value={qEn}
            onChange={(e) => setQEn(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#090b10] border border-white/[0.12] text-xs font-mono text-white"
          />
          <input
            type="text"
            placeholder="Câu hỏi (VI)"
            value={qVi}
            onChange={(e) => setQVi(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#090b10] border border-white/[0.12] text-xs font-mono text-white"
          />
          <textarea
            rows={2}
            required
            placeholder="Answer (EN) *"
            value={aEn}
            onChange={(e) => setAEn(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#090b10] border border-white/[0.12] text-xs font-mono text-white"
          />
          <textarea
            rows={2}
            placeholder="Trả lời (VI)"
            value={aVi}
            onChange={(e) => setAVi(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#090b10] border border-white/[0.12] text-xs font-mono text-white"
          />
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ededed] hover:bg-white text-[#05070a] font-mono text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isVi ? "Thêm FAQ" : "Add FAQ"}</span>
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="p-4 rounded-xl bg-[#050609] border border-white/[0.08] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="text-sm font-semibold text-white">
                  {isVi ? faq.questionVi : faq.questionEn}
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {isVi ? faq.answerVi : faq.answerEn}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void onToggleFaqVisible(faq)}
                  aria-label="Toggle FAQ visibility"
                  className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] text-neutral-300 cursor-pointer"
                >
                  {faq.visible ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => void onDeleteFaq(faq.id)}
                  aria-label="Delete FAQ"
                  className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-red-500/20 text-neutral-300 hover:text-red-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

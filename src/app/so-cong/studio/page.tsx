"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileUp, FolderOpen, ShieldCheck } from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";

type Result = { files: number; records: number; turns: number; tokens: number; days: number; agents: string[] };

function inspectRecord(value: unknown, accum: { records: number; turns: number; tokens: number; dates: Set<string>; agents: Set<string> }) {
  if (!value || typeof value !== "object") return;
  const row = value as Record<string, unknown>;
  accum.records += 1;
  const role = String(row.role ?? row.type ?? row.message_type ?? "").toLowerCase();
  const isTurn = ["assistant", "model", "model_response", "assistant_message", "response"].some((part) => role.includes(part));
  if (isTurn) accum.turns += 1;
  const usage = (row.usage && typeof row.usage === "object" ? row.usage : row) as Record<string, unknown>;
  for (const key of ["input_tokens", "prompt_tokens", "output_tokens", "completion_tokens", "cache_read_tokens"]) {
    const count = Number(usage[key]);
    if (Number.isFinite(count) && count > 0) accum.tokens += count;
  }
  const dateRaw = row.timestamp ?? row.created_at ?? row.createdAt ?? row.time;
  const date = typeof dateRaw === "number"
    ? new Date(dateRaw < 1e12 ? dateRaw * 1000 : dateRaw)
    : new Date(String(dateRaw ?? ""));
  if (Number.isFinite(date.getTime())) accum.dates.add(date.toISOString().slice(0, 10));
  const agent = String(row.agent ?? row.provider ?? row.source ?? "").toLowerCase();
  if (agent) accum.agents.add(agent.slice(0, 28));
}

async function parseFiles(files: File[]): Promise<Result> {
  const accum = { records: 0, turns: 0, tokens: 0, dates: new Set<string>(), agents: new Set<string>() };
  for (const file of files) {
    if (!/\.(jsonl|ndjson|json)$/i.test(file.name)) continue;
    const text = await file.text();
    if (/\.json$/i.test(file.name)) {
      try {
        const json: unknown = JSON.parse(text);
        if (Array.isArray(json)) json.forEach((row) => inspectRecord(row, accum));
        else inspectRecord(json, accum);
      } catch { /* Skip malformed files; never expose their contents. */ }
      continue;
    }
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) continue;
      try { inspectRecord(JSON.parse(line), accum); } catch { /* Skip partial JSONL records. */ }
    }
  }
  return {
    files: files.length,
    records: accum.records,
    turns: accum.turns,
    tokens: accum.tokens,
    days: accum.dates.size,
    agents: [...accum.agents].sort(),
  };
}

export default function WorkLedgerStudioPage() {
  const { language } = useLanguage();
  const isVi = language === "vi";
  const inputRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const process = useCallback(async (files: File[]) => {
    setBusy(true);
    setError("");
    try {
      const supported = files.filter((file) => /\.(jsonl|ndjson|json)$/i.test(file.name));
      if (!supported.length) throw new Error(isVi ? "Chọn file JSONL/NDJSON/JSON." : "Choose JSONL, NDJSON, or JSON files.");
      setResult(await parseFiles(supported));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read these files.");
    } finally {
      setBusy(false);
    }
  }, [isVi]);

  const chooseFolder = async () => {
    type DirectoryHandle = FileSystemDirectoryHandle & {
      entries(): AsyncIterableIterator<[string, FileSystemFileHandle | FileSystemDirectoryHandle]>;
    };
    const picker = (window as Window & { showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle> }).showDirectoryPicker;
    if (!picker) {
      inputRef.current?.click();
      return;
    }
    try {
      const directory = await picker();
      const files: File[] = [];
      const walk = async (handle: FileSystemDirectoryHandle) => {
        for await (const [, entry] of (handle as DirectoryHandle).entries()) {
          if (entry.kind === "directory") await walk(entry);
          else if (/\.(jsonl|ndjson|json)$/i.test(entry.name)) files.push(await entry.getFile());
        }
      };
      await walk(directory);
      await process(files);
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setError(isVi ? "Không đọc được thư mục đã chọn." : "Could not read the selected folder.");
    }
  };

  return (
    <main className="min-h-screen bg-[#05070b] px-5 py-10 text-white">
      <section className="mx-auto max-w-4xl">
        <Link href="/so-cong" className="inline-flex items-center gap-2 font-mono text-xs text-neutral-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> {isVi ? "Quay lại Sổ Công" : "Back to Work Ledger"}
        </Link>
        <header className="mt-10">
          <p className="font-mono text-xs uppercase tracking-[.2em] text-sky-300">THINKAI STUDIO · LOCAL TOOL</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">{isVi ? "Xưởng Sổ Công" : "Work Ledger Studio"}</h1>
          <p className="mt-4 max-w-2xl text-neutral-400">
            {isVi
              ? "Chọn log agent từ máy của bạn. Phân tích diễn ra trong trình duyệt; file gốc không được tải lên."
              : "Select agent logs from your device. Parsing happens in this browser; source files are never uploaded."}
          </p>
        </header>

        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => { event.preventDefault(); void process(Array.from(event.dataTransfer.files)); }}
          className="mt-8 rounded-2xl border border-dashed border-sky-300/35 bg-[#0b1019] p-6 sm:p-10"
        >
          <div className="mx-auto max-w-xl text-center">
            <FileUp className="mx-auto h-8 w-8 text-sky-300" />
            <h2 className="mt-4 text-lg font-bold">{isVi ? "Thả log vào đây" : "Drop logs here"}</h2>
            <p className="mt-2 text-xs text-neutral-500">.jsonl · .ndjson · .json</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button onClick={() => inputRef.current?.click()} className="rounded-lg bg-sky-300 px-4 py-2.5 font-mono text-xs font-black text-[#06111d]">
                {isVi ? "Chọn file" : "Choose files"}
              </button>
              <button onClick={() => void chooseFolder()} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 font-mono text-xs text-neutral-200">
                <FolderOpen className="h-4 w-4" /> {isVi ? "Chọn thư mục" : "Choose folder"}
              </button>
            </div>
            <input ref={inputRef} hidden type="file" multiple accept=".jsonl,.ndjson,.json" onChange={(event) => void process(Array.from(event.target.files || []))} />
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[.04] p-4 text-xs text-emerald-100/80">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
          <p>{isVi ? "Xử lý cục bộ trong tab hiện tại. Không gửi log lên máy chủ. Không lưu nội dung hội thoại." : "Processed locally in this tab. No logs are sent to a server. Conversation contents are not retained."}</p>
        </div>

        {error && <p role="alert" className="mt-5 text-sm text-rose-300">{error}</p>}
        {busy && <p className="mt-5 font-mono text-xs text-sky-200">{isVi ? "Đang phân tích trong trình duyệt…" : "Parsing in your browser…"}</p>}
        {result && (
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#0b1019] p-5 sm:p-7" aria-live="polite">
            <h2 className="font-mono text-xs uppercase tracking-[.16em] text-sky-300">{isVi ? "Tóm tắt cục bộ" : "Local summary"}</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                [isVi ? "Tệp" : "Files", result.files],
                [isVi ? "Bản ghi" : "Records", result.records],
                [isVi ? "Lượt AI" : "AI turns", result.turns],
                [isVi ? "Token đã ghi" : "Recorded tokens", result.tokens.toLocaleString()],
                [isVi ? "Ngày hoạt động" : "Active days", result.days],
              ].map(([label, value]) => <div key={String(label)} className="rounded-lg border border-white/10 bg-black/20 p-3"><p className="text-[10px] text-neutral-500">{label}</p><p className="mt-1 font-mono text-lg font-bold">{value}</p></div>)}
            </div>
            {result.agents.length > 0 && <p className="mt-4 text-xs text-neutral-400">{isVi ? "Nguồn nhận diện:" : "Detected sources:"} {result.agents.join(" · ")}</p>}
            <p className="mt-4 text-[11px] text-neutral-500">{isVi ? "Bản xem thử này hỗ trợ log JSON/JSONL tổng quát; SQLite và từng định dạng agent sẽ được bổ sung riêng." : "This preview supports generic JSON/JSONL logs; SQLite and agent-specific adapters are future work."}</p>
          </section>
        )}
      </section>
    </main>
  );
}

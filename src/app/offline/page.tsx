"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

type Obstacle = { x: number; width: number; height: number; label: string };

export default function OfflinePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { language } = useLanguage();
  const isVi = language === "vi";
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [running, setRunning] = useState(true);
  const restartRef = useRef<() => void>(() => {});

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setBest(Number(localStorage.getItem("thinkai-offline-best") || 0));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const jump = useCallback(() => {
    if (!running) {
      restartRef.current();
      return;
    }
    window.dispatchEvent(new Event("thinkai-runner-jump"));
  }, [running]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx = context;
    const width = 900;
    const height = 300;
    const ground = 235;
    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let points = 0;
    let speed = 4;
    let playerY = ground - 42;
    let velocity = 0;
    let isOver = false;
    let obstacles: Obstacle[] = [];
    let spawn = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const reset = () => {
      points = 0;
      speed = 4;
      playerY = ground - 42;
      velocity = 0;
      obstacles = [];
      spawn = 0;
      elapsed = 0;
      isOver = false;
      setScore(0);
      setRunning(true);
    };
    restartRef.current = reset;

    const frame = (now: number) => {
      const dt = Math.min((now - (last || now)) / 16.67, 2);
      last = now;
      elapsed += dt;
      const w = width;
      ctx.clearRect(0, 0, w, height);

      // ThinkAI Studio's dark instrument-panel language: fine grid + restrained cyan scanlines.
      ctx.fillStyle = "#080b12";
      ctx.fillRect(0, 0, w, height);
      ctx.strokeStyle = "rgba(111,144,184,.12)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += 24) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y <= height; y += 24) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.fillStyle = "rgba(56,189,248,.05)";
      ctx.fillRect(0, 0, w, 2);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(0, 0, ((elapsed * 1.4) % w), 1);

      ctx.strokeStyle = "rgba(148,163,184,.65)";
      ctx.beginPath(); ctx.moveTo(0, ground + .5); ctx.lineTo(w, ground + .5); ctx.stroke();
      ctx.fillStyle = "rgba(148,163,184,.55)";
      for (let i = 0; i < 40; i++) {
        const x = (i * 37 - elapsed * speed * 2) % w;
        ctx.fillRect((x + w) % w, ground + 9 + (i % 3) * 5, 2, 1);
      }

      if (!isOver) {
        points += dt * 0.12;
        speed = Math.min(8, 4 + points / 450);
        spawn += dt;
        if (spawn > Math.max(46, 90 - speed * 5)) {
          const options = ["500", "404", "TIMEOUT", "429"];
          obstacles.push({ x: w + 20, width: 38 + Math.random() * 24, height: 30 + Math.random() * 20, label: options[Math.floor(Math.random() * options.length)] });
          spawn = 0;
        }
        velocity += 0.65 * dt;
        playerY = Math.min(ground - 42, playerY + velocity * dt);
        if (playerY >= ground - 42) velocity = 0;
        obstacles = obstacles.filter((item) => item.x + item.width > -10);
        for (const obstacle of obstacles) {
          obstacle.x -= speed * dt;
          if (obstacle.x < 86 && obstacle.x + obstacle.width > 40 && playerY + 38 > ground - obstacle.height) {
            isOver = true;
            setRunning(false);
            const final = Math.floor(points);
            setBest((old) => {
              const next = Math.max(old, final);
              localStorage.setItem("thinkai-offline-best", String(next));
              return next;
            });
          }
        }
        setScore(Math.floor(points));
      }

      // Tiny terminal runner mascot.
      ctx.fillStyle = "#111827";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.fillRect(40, playerY, 38, 38);
      ctx.strokeRect(40, playerY, 38, 38);
      ctx.fillStyle = "#e5f5ff";
      ctx.font = "900 12px ui-monospace,monospace";
      ctx.fillText("TAI", 47, playerY + 23);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(47, playerY + 30, 5, 5);
      ctx.fillRect(66, playerY + 30, 5, 5);

      for (const obstacle of obstacles) {
        ctx.fillStyle = "#f97362";
        ctx.fillRect(obstacle.x, ground - obstacle.height, obstacle.width, obstacle.height);
        ctx.strokeStyle = "#ffd2c8";
        ctx.strokeRect(obstacle.x + .5, ground - obstacle.height + .5, obstacle.width - 1, obstacle.height - 1);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 9px ui-monospace,monospace";
        ctx.fillText(obstacle.label, obstacle.x + 3, ground - obstacle.height + 15);
      }
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        raf = requestAnimationFrame(frame);
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if ([" ", "ArrowUp"].includes(event.key)) { event.preventDefault(); if (playerY >= ground - 42) velocity = -10; }
      if (event.key.toLowerCase() === "r") reset();
      if (event.key === "Escape") history.back();
    };
    const onJump = () => { if (!isOver && playerY >= ground - 42) velocity = -10; };
    window.addEventListener("keydown", onKey);
    window.addEventListener("thinkai-runner-jump", onJump);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("thinkai-runner-jump", onJump);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#05070b] px-5 py-10 text-white">
      <section className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 font-mono text-xs text-neutral-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> {isVi ? "Về studio" : "Back to studio"}
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[.2em] text-sky-300">THINKAI STUDIO · OFFLINE RUNNER</span>
        </div>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-sky-300">{isVi ? "MẤT KẾT NỐI" : "CONNECTION LOST"}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">{isVi ? "Vẫn ship thôi." : "Ship it anyway."}</h1>
            <p className="mt-2 text-sm text-neutral-400">{isVi ? "Một khoảng nghỉ ngắn giữa các lần triển khai." : "A short break between deployments."}</p>
          </div>
          <div className="text-right font-mono text-xs text-neutral-400">
            <p>SCORE <strong className="text-white">{score}</strong></p>
            <p className="mt-1">BEST <strong className="text-sky-300">{best}</strong></p>
          </div>
        </div>
        <button
          type="button"
          onClick={jump}
          onPointerDown={(event) => { if (event.pointerType !== "mouse") jump(); }}
          aria-label={isVi ? "Nhảy hoặc chơi lại" : "Jump or restart"}
          className="block w-full touch-manipulation overflow-hidden rounded-xl border border-white/10 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          <canvas ref={canvasRef} className="block aspect-[3/1] w-full" aria-label={isVi ? "Trò chơi né chướng ngại ThinkAI" : "ThinkAI obstacle runner game"} />
        </button>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-400">
          <p>{isVi ? "Nhấn Space / ↑ hoặc chạm để nhảy · R chơi lại · Esc quay lại" : "Space / ↑ or tap to jump · R to restart · Esc to go back"}</p>
          {!running && <button onClick={() => restartRef.current()} className="inline-flex items-center gap-2 rounded-lg border border-sky-300/30 px-3 py-2 text-sky-200"><RotateCcw className="h-3.5 w-3.5" /> {isVi ? "Chơi lại" : "Restart"}</button>}
        </div>
        <span className="sr-only" aria-live="polite">{isVi ? `Điểm ${score}, cao nhất ${best}` : `Score ${score}, best ${best}`}</span>
      </section>
    </main>
  );
}

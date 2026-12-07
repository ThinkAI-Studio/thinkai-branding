"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, RotateCcw, Volume2, VolumeX } from "@/components/tai-ui/icons";
import { useLanguage } from "@/context/LanguageContext";
import {
  RUNNER_GROUND_Y,
  RUNNER_HEIGHT,
  RUNNER_WIDTH,
  MASCOT_DUCK_W,
  MASCOT_STAND_W,
  MASCOT_X,
  createAsciiBurst,
  createInitialClouds,
  drawAsciiMascot,
  drawAsciiObstacle,
  getRunnerPalette,
  playRunnerSound,
  spawnRunnerObstacle,
  type MascotPose,
  type RunnerObstacle,
  type RunnerParticle,
} from "@/components/platform/offline-runner-engine";

const JUMP_VELOCITY = -13.2;
const GRAVITY = 0.62;
const FAST_FALL_MULT = 2.2;
const BASE_SPEED = 5.4;
const MAX_SPEED = 9.6;
const JUMP_BUFFER_MS = 120;
const GAME_OVER_RETRY_COOLDOWN_MS = 250;

export default function OfflinePage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [speedLabel, setSpeedLabel] = useState("1.0x");
  const [running, setRunning] = useState(true);
  const [hitLabel, setHitLabel] = useState<string | null>(null);
  const [isLight, setIsLight] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const isLightRef = useRef(false);
  const isViRef = useRef(isVi);
  const soundEnabledRef = useRef(true);
  const duckHeldRef = useRef(false);
  const jumpRequestRef = useRef<() => void>(() => {});
  const restartRef = useRef<() => void>(() => {});

  useEffect(() => {
    isViRef.current = isVi;
  }, [isVi]);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedBest = Number(localStorage.getItem("thinkai-offline-best") || 0);
        if (Number.isFinite(savedBest) && savedBest > 0) {
          setBest(savedBest);
        }
        const savedMute = localStorage.getItem("thinkai-offline-muted");
        if (savedMute === "1") {
          setSoundEnabled(false);
        }
      } catch {
        // Ignore private-browsing storage restrictions
      }

      setIsLight(document.documentElement.dataset.theme === "light");
    });

    const observer = new MutationObserver(() => {
      setIsLight(document.documentElement.dataset.theme === "light");
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("thinkai-offline-muted", next ? "0" : "1");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const ctx = context;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = RUNNER_WIDTH * dpr;
    canvas.height = RUNNER_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let raf = 0;
    let lastNow = 0;
    let elapsed = 0;
    let points = 0;
    let lastReportedScore = 0;
    let lastReportedSpeed = "1.0x";
    let speed = BASE_SPEED;
    let playerBottomY = RUNNER_GROUND_Y;
    let velocityY = 0;
    let wasAirborne = false;
    let isOver = false;
    let gameOverAtMs = 0;
    let crashBadge = "";
    let jumpBufferUntilMs = 0;
    let milestoneFlash = 0;
    let nextMilestone = 100;
    let shakeTimer = 0;
    let dustCooldown = 0;
    let spawnDist = 0;
    let nextSpawnDist = 320;

    let obstacles: RunnerObstacle[] = [];
    let particles: RunnerParticle[] = [];
    const clouds = createInitialClouds();

    const reset = () => {
      points = 0;
      lastReportedScore = 0;
      lastReportedSpeed = "1.0x";
      speed = BASE_SPEED;
      playerBottomY = RUNNER_GROUND_Y;
      velocityY = 0;
      wasAirborne = false;
      isOver = false;
      gameOverAtMs = 0;
      crashBadge = "";
      jumpBufferUntilMs = 0;
      milestoneFlash = 0;
      nextMilestone = 100;
      shakeTimer = 0;
      dustCooldown = 0;
      spawnDist = 0;
      nextSpawnDist = 320;
      obstacles = [];
      particles = [];
      setScore(0);
      setSpeedLabel("1.0x");
      setHitLabel(null);
      setRunning(true);
    };

    const requestJump = () => {
      const now = performance.now();
      if (isOver) {
        if (now - gameOverAtMs >= GAME_OVER_RETRY_COOLDOWN_MS) {
          reset();
        }
        return;
      }
      jumpBufferUntilMs = now + JUMP_BUFFER_MS;
    };

    restartRef.current = reset;
    jumpRequestRef.current = requestJump;

    const frame = (now: number) => {
      const dt = Math.min((now - (lastNow || now)) / 16.67, 2);
      lastNow = now;
      elapsed += dt;

      const palette = getRunnerPalette(isLightRef.current);
      const reducedMotion = motionQuery.matches;

      if (!isOver) {
        points += dt * 0.14;
        speed = Math.min(MAX_SPEED, BASE_SPEED + points / 220);

        if (playerBottomY >= RUNNER_GROUND_Y - 0.5 && now <= jumpBufferUntilMs) {
          velocityY = JUMP_VELOCITY;
          duckHeldRef.current = false;
          jumpBufferUntilMs = 0;
          wasAirborne = true;
          playRunnerSound("jump", soundEnabledRef.current);
          particles.push(
            ...createAsciiBurst(MASCOT_X + 36, RUNNER_GROUND_Y - 4, 5, palette.accent, 2.2)
          );
        }

        const gravityMult = duckHeldRef.current && playerBottomY < RUNNER_GROUND_Y ? FAST_FALL_MULT : 1;
        velocityY += GRAVITY * gravityMult * dt;
        playerBottomY = Math.min(RUNNER_GROUND_Y, playerBottomY + velocityY * dt);

        if (playerBottomY >= RUNNER_GROUND_Y) {
          if (wasAirborne) {
            wasAirborne = false;
            particles.push(
              ...createAsciiBurst(MASCOT_X + 36, RUNNER_GROUND_Y - 2, 4, palette.pebble, 1.4)
            );
          }
          velocityY = 0;
        } else {
          wasAirborne = true;
        }

        if (playerBottomY >= RUNNER_GROUND_Y - 0.5 && !reducedMotion) {
          dustCooldown -= dt;
          if (dustCooldown <= 0) {
            dustCooldown = 14;
            particles.push({
              x: MASCOT_X + 20,
              y: RUNNER_GROUND_Y - 4,
              vx: -speed * 0.45,
              vy: -0.35 - Math.random() * 0.4,
              life: 0,
              maxLife: 16,
              glyph: Math.random() < 0.5 ? "." : ":",
              color: palette.pebble,
            });
          }
        }

        spawnDist += speed * dt;
        if (spawnDist >= nextSpawnDist) {
          obstacles.push(spawnRunnerObstacle(ctx, Math.floor(points)));
          spawnDist = 0;
          const minGap = Math.max(260, 300 + speed * 14);
          nextSpawnDist = minGap + Math.random() * 170;
        }

        // Tight core-body hitbox (ignores ear tips & outstretched arms)
        const isAirborne = playerBottomY < RUNNER_GROUND_Y - 1;
        const isDucking = duckHeldRef.current && !isAirborne;
        const pLeft = isDucking ? MASCOT_X + 16 : MASCOT_X + 20;
        const pRight = isDucking ? MASCOT_X + MASCOT_DUCK_W - 18 : MASCOT_X + MASCOT_STAND_W - 22;
        const pTop = isDucking ? playerBottomY - 32 : playerBottomY - 54;
        const pBottom = isDucking ? playerBottomY - 2 : playerBottomY - 4;

        obstacles = obstacles.filter((item) => item.x + item.width > -40);
        for (const obstacle of obstacles) {
          obstacle.x -= speed * dt;
          const oLeft = obstacle.x + 3;
          const oRight = obstacle.x + obstacle.width - 3;
          const oTop = RUNNER_GROUND_Y - obstacle.yOffsetFromGround - obstacle.height + 3;
          const oBottom = RUNNER_GROUND_Y - obstacle.yOffsetFromGround - 2;

          if (pRight > oLeft && pLeft < oRight && pBottom > oTop && pTop < oBottom) {
            isOver = true;
            gameOverAtMs = now;
            crashBadge = obstacle.badge;
            shakeTimer = reducedMotion ? 0 : 9;
            playRunnerSound("crash", soundEnabledRef.current);
            particles.push(
              ...createAsciiBurst((pLeft + pRight) * 0.5, (pTop + pBottom) * 0.5, 12, palette.blush, 4.5)
            );
            setHitLabel(obstacle.badge);
            setRunning(false);

            const finalScore = Math.floor(points);
            setScore(finalScore);
            setBest((old) => {
              const next = Math.max(old, finalScore);
              try {
                localStorage.setItem("thinkai-offline-best", String(next));
              } catch {
                // Ignore storage errors
              }
              return next;
            });
            break;
          }
        }

        const intScore = Math.floor(points);
        if (!isOver && intScore >= nextMilestone) {
          nextMilestone += 100;
          milestoneFlash = 14;
          playRunnerSound("milestone", soundEnabledRef.current);
        }

        if (!isOver && intScore !== lastReportedScore) {
          lastReportedScore = intScore;
          setScore(intScore);
        }

        const nextSpeedStr = `${(speed / BASE_SPEED).toFixed(1)}x`;
        if (nextSpeedStr !== lastReportedSpeed) {
          lastReportedSpeed = nextSpeedStr;
          setSpeedLabel(nextSpeedStr);
        }
      }

      if (milestoneFlash > 0) milestoneFlash = Math.max(0, milestoneFlash - dt);
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      particles = particles.filter((p) => p.life < p.maxLife);
      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life += dt;
      }

      if (!isOver && !reducedMotion) {
        for (const c of clouds) {
          c.x -= speed * c.speedFactor * dt;
          if (c.x < -120) c.x = RUNNER_WIDTH + 60 + Math.random() * 80;
        }
      }

      ctx.save();
      if (shakeTimer > 0) {
        const mag = shakeTimer * 0.45;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, RUNNER_WIDTH, RUNNER_HEIGHT);

      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      for (let x = 0; x <= RUNNER_WIDTH; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, RUNNER_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= RUNNER_HEIGHT; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(RUNNER_WIDTH, y);
        ctx.stroke();
      }

      ctx.fillStyle = palette.scanlineTint;
      ctx.fillRect(0, 0, RUNNER_WIDTH, 2);
      if (!reducedMotion) {
        ctx.fillStyle = milestoneFlash > 0 ? palette.blush : palette.accent;
        ctx.fillRect(0, 0, (elapsed * 2.2) % RUNNER_WIDTH, 1.5);
      }

      ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      ctx.fillStyle = palette.cloud;
      for (const c of clouds) {
        ctx.fillText(c.text, c.x, c.y);
      }

      ctx.strokeStyle = palette.horizon;
      ctx.beginPath();
      ctx.moveTo(0, RUNNER_GROUND_Y + 0.5);
      ctx.lineTo(RUNNER_WIDTH, RUNNER_GROUND_Y + 0.5);
      ctx.stroke();

      ctx.fillStyle = palette.pebble;
      for (let i = 0; i < 40; i++) {
        const px = (i * 37 - elapsed * speed * 1.8) % RUNNER_WIDTH;
        ctx.fillRect((px + RUNNER_WIDTH) % RUNNER_WIDTH, RUNNER_GROUND_Y + 9 + (i % 3) * 5, 3, 1);
      }

      for (const obstacle of obstacles) {
        drawAsciiObstacle(ctx, obstacle, elapsed, palette);
      }

      let pose: MascotPose = "run1";
      if (isOver) {
        pose = "crash";
      } else if (playerBottomY < RUNNER_GROUND_Y - 1) {
        pose = "jump";
      } else if (duckHeldRef.current) {
        pose = "duck";
      } else {
        pose = Math.floor(elapsed / 8) % 2 === 0 ? "run1" : "run2";
      }
      drawAsciiMascot(ctx, pose, MASCOT_X, playerBottomY, palette);

      ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillText(p.glyph, p.x, p.y);
        ctx.restore();
      }

      if (isOver) {
        const cardW = 316;
        const cardH = 92;
        const cx = (RUNNER_WIDTH - cardW) * 0.5;
        const cy = 62;
        ctx.fillStyle = palette.overlayBg;
        ctx.strokeStyle = palette.overlayBorder;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cardW, cardH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.font = '800 12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        ctx.fillStyle = palette.overlayTitle;
        const hitLine = isViRef.current
          ? `VA CHẠM ${crashBadge || "BUG"}`
          : `CRASH · HIT ${crashBadge || "BUG"}`;
        ctx.fillText(hitLine, RUNNER_WIDTH * 0.5, cy + 28);

        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        ctx.fillStyle = palette.overlaySub;
        const retryLine = isViRef.current
          ? "NHẤN SPACE / CHẠM ĐỂ CHƠI LẠI"
          : "PRESS SPACE OR TAP TO RETRY";
        ctx.fillText(retryLine, RUNNER_WIDTH * 0.5, cy + 58);
      }

      ctx.restore();
      raf = requestAnimationFrame(frame);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;

      if (event.key === " " || event.key === "ArrowUp" || event.key.toLowerCase() === "w") {
        event.preventDefault();
        requestJump();
      } else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
        event.preventDefault();
        duckHeldRef.current = true;
      } else if (event.key.toLowerCase() === "r") {
        reset();
      } else if (event.key.toLowerCase() === "m") {
        toggleSound();
      } else if (event.key === "Escape") {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push("/");
        }
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
        duckHeldRef.current = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [router, toggleSound]);

  return (
    <main
      className={`min-h-screen px-5 py-10 transition-colors ${
        isLight ? "bg-[#f4f5f7] text-[#111827]" : "bg-[#05070b] text-white"
      }`}
    >
      <section className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className={`inline-flex items-center gap-2 font-mono text-xs transition-colors ${
              isLight
                ? "text-neutral-600 hover:text-black"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isVi ? "Về studio" : "Back to studio"}</span>
          </Link>

          <div className="flex items-center gap-3">
            <span
              className={`font-mono text-[11px] uppercase tracking-[.2em] ${
                isLight ? "text-sky-700" : "text-sky-300"
              }`}
            >
              THINKAI STUDIO · ASCII RUNNER
            </span>
            <button
              type="button"
              data-testid="runner-sound-btn"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? (isVi ? "Tắt âm thanh" : "Mute sound") : isVi ? "Bật âm thanh" : "Enable sound"}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isLight
                  ? "border-black/15 bg-white text-neutral-800 hover:bg-neutral-100"
                  : "border-white/15 bg-white/[0.04] text-neutral-300 hover:bg-white/[0.09] hover:text-white"
              }`}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{soundEnabled ? (isVi ? "Âm bật" : "SFX On") : isVi ? "Tắt tiếng" : "Muted"}</span>
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p
              data-testid="offline-context-badge"
              className={`font-mono text-xs font-semibold uppercase tracking-[.14em] ${
                isLight ? "text-sky-700" : "text-sky-300"
              }`}
            >
              {isVi ? "ĐANG HOÀN THIỆN · NGHỈ GIẢI LAO" : "IN THE PIPELINE · COFFEE BREAK"}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
              {isVi ? "Vẫn ship thôi." : "Ship it anyway."}
            </h1>
            <p
              className={`mt-2 max-w-2xl text-sm ${
                isLight ? "text-neutral-600" : "text-neutral-400"
              }`}
            >
              {isVi
                ? "Một khoảng nghỉ ngắn trong lúc tính năng đang hoàn thiện — nhảy né bug cùng linh vật ASCII nhé."
                : "A quick break while features are being shipped — dodge incoming bugs with our ASCII mascot."}
            </p>
          </div>

          <div
            className={`flex sm:flex-col items-center sm:items-end gap-4 sm:gap-1 font-mono text-xs ${
              isLight ? "text-neutral-600" : "text-neutral-400"
            }`}
          >
            <p>
              SCORE <strong className={isLight ? "text-black" : "text-white"}>{score}</strong>
            </p>
            <p>
              BEST <strong className={isLight ? "text-sky-700" : "text-sky-300"}>{best}</strong>
            </p>
            <p>
              SPEED{" "}
              <strong className={isLight ? "text-neutral-800" : "text-neutral-200"}>
                {speedLabel}
              </strong>
            </p>
          </div>
        </div>

        <div
          className={`overflow-hidden rounded-xl border ${
            isLight
              ? "border-black/15 bg-[#faf6ee] shadow-[0_18px_50px_rgba(15,23,42,0.08)]"
              : "border-white/10 bg-[#080b12] shadow-[0_24px_70px_rgba(0,0,0,0.6)]"
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={(event) => {
              if (event.pointerType !== "mouse") event.preventDefault();
              jumpRequestRef.current();
            }}
            tabIndex={0}
            className="block aspect-[3/1] w-full cursor-pointer select-none touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            aria-label={isVi ? "Trò chơi linh vật ASCII ThinkAI" : "ThinkAI ASCII mascot runner game"}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="runner-jump-btn"
              onPointerDown={(event) => {
                if (event.pointerType !== "mouse") event.preventDefault();
                jumpRequestRef.current();
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 font-mono text-xs font-bold cursor-pointer select-none touch-manipulation transition-colors active:scale-95 ${
                isLight
                  ? "border-black/20 bg-white text-black hover:bg-neutral-100"
                  : "border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.15]"
              }`}
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>{isVi ? "Nhảy (Space)" : "Jump (Space)"}</span>
            </button>

            <button
              type="button"
              data-testid="runner-duck-btn"
              onPointerDown={(event) => {
                if (event.pointerType !== "mouse") event.preventDefault();
                duckHeldRef.current = true;
              }}
              onPointerUp={() => {
                duckHeldRef.current = false;
              }}
              onPointerLeave={() => {
                duckHeldRef.current = false;
              }}
              onPointerCancel={() => {
                duckHeldRef.current = false;
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 font-mono text-xs font-bold cursor-pointer select-none touch-manipulation transition-colors active:scale-95 ${
                isLight
                  ? "border-black/20 bg-white text-neutral-800 hover:bg-neutral-100"
                  : "border-white/15 bg-white/[0.05] text-neutral-200 hover:bg-white/[0.12]"
              }`}
            >
              <ArrowDown className="h-3.5 w-3.5" />
              <span>{isVi ? "Cúi (↓)" : "Duck (↓)"}</span>
            </button>

            {!running && (
              <button
                type="button"
                data-testid="runner-restart-btn"
                onClick={() => restartRef.current()}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-bold cursor-pointer transition-colors ${
                  isLight
                    ? "border-sky-600/40 bg-sky-50 text-sky-800 hover:bg-sky-100"
                    : "border-sky-300/35 bg-sky-400/15 text-sky-200 hover:bg-sky-400/25"
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {hitLabel
                    ? isVi
                      ? `Chơi lại (${hitLabel})`
                      : `Retry (${hitLabel})`
                    : isVi
                      ? "Chơi lại"
                      : "Restart"}
                </span>
              </button>
            )}
          </div>

          <p className={`font-mono text-xs ${isLight ? "text-neutral-600" : "text-neutral-400"}`}>
            {isVi
              ? "Space / ↑ nhảy · ↓ cúi né drone · M bật/tắt tiếng · R chơi lại · Esc quay lại"
              : "Space / ↑ jump · ↓ duck drones · M mute · R restart · Esc back"}
          </p>
        </div>

        <span className="sr-only" aria-live="polite">
          {isVi ? `Điểm ${score}, cao nhất ${best}` : `Score ${score}, best ${best}`}
        </span>
      </section>
    </main>
  );
}

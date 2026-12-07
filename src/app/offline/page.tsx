"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "@/components/tai-ui/icons";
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
import {
  createInitialSnakeState,
  drawSnakeBoard,
  enqueueSnakeDirection,
  stepSnakeState,
  type SnakeDir,
} from "@/components/platform/offline-snake-engine";

type OfflineGameMode = "runner" | "snake";

const JUMP_VELOCITY = -13.2;
const GRAVITY = 0.62;
const FAST_FALL_MULT = 2.2;
const BASE_SPEED = 5.4;
const MAX_SPEED = 9.6;
const JUMP_BUFFER_MS = 120;
const COYOTE_TIME_MS = 85;
const GAME_OVER_RETRY_COOLDOWN_MS = 250;
const FIXED_MILESTONES = [100, 250, 500, 1000] as const;

export default function OfflinePage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [activeGame, setActiveGame] = useState<OfflineGameMode>("runner");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [snakeBest, setSnakeBest] = useState(0);
  const [speedLabel, setSpeedLabel] = useState("1.0x");
  const [snakeLength, setSnakeLength] = useState(4);
  const [running, setRunning] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hitLabel, setHitLabel] = useState<string | null>(null);
  const [isLight, setIsLight] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const isLightRef = useRef(false);
  const isViRef = useRef(isVi);
  const soundEnabledRef = useRef(true);
  const duckHeldRef = useRef(false);
  const jumpHeldRef = useRef(false);
  const jumpRequestRef = useRef<() => void>(() => {});
  const jumpReleaseRef = useRef<() => void>(() => {});
  const restartRef = useRef<() => void>(() => {});
  const togglePauseRef = useRef<() => void>(() => {});
  const snakeDirRef = useRef<(dir: SnakeDir) => void>(() => {});
  const swipeOriginRef = useRef<{ x: number; y: number } | null>(null);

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
        const savedSnakeBest = Number(localStorage.getItem("thinkai-offline-snake-best") || 0);
        if (Number.isFinite(savedSnakeBest) && savedSnakeBest > 0) {
          setSnakeBest(savedSnakeBest);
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

    if (activeGame === "snake") {
      duckHeldRef.current = false;
      jumpHeldRef.current = false;

      let raf = 0;
      let lastNow = 0;
      let elapsed = 0;
      let stepAccumulatorMs = 0;
      let state = createInitialSnakeState();
      let particles: RunnerParticle[] = [];

      queueMicrotask(() => {
        setScore(0);
        setSnakeLength(state.segments.length);
        setHitLabel(null);
        setPaused(false);
        setRunning(true);
      });

      const resetSnake = () => {
        state = createInitialSnakeState();
        particles = [];
        stepAccumulatorMs = 0;
        setScore(0);
        setSnakeLength(state.segments.length);
        setHitLabel(null);
        setPaused(false);
        setRunning(true);
      };

      const toggleSnakePause = () => {
        if (state.over) return;
        state.paused = !state.paused;
        setPaused(state.paused);
      };

      const pushSnakeDir = (dir: SnakeDir) => {
        enqueueSnakeDirection(state, dir);
      };

      restartRef.current = resetSnake;
      togglePauseRef.current = toggleSnakePause;
      snakeDirRef.current = pushSnakeDir;
      jumpRequestRef.current = () => {
        if (state.over) resetSnake();
      };
      jumpReleaseRef.current = () => {};

      const frameSnake = (now: number) => {
        const deltaMs = lastNow ? Math.min(now - lastNow, 80) : 16.67;
        const dt = deltaMs / 16.67;
        lastNow = now;
        elapsed += dt;

        const palette = getRunnerPalette(isLightRef.current);

        if (!state.over && !state.paused) {
          stepAccumulatorMs += deltaMs;
          while (stepAccumulatorMs >= state.tickMs && !state.over) {
            stepAccumulatorMs -= state.tickMs;
            const res = stepSnakeState(state, palette);
            if (res.burst.length > 0) particles.push(...res.burst);
            if (res.ate) {
              playRunnerSound("milestone", soundEnabledRef.current);
              setScore(state.score);
              setSnakeLength(state.segments.length);
            }
            if (res.crashed) {
              playRunnerSound("crash", soundEnabledRef.current);
              setHitLabel(state.crashReason);
              setRunning(false);
              const finalScore = state.score;
              setSnakeBest((old) => {
                const next = Math.max(old, finalScore);
                try {
                  localStorage.setItem("thinkai-offline-snake-best", String(next));
                } catch {
                  // Ignore storage errors
                }
                return next;
              });
            }
          }
        }

        particles = particles.filter((p) => p.life < p.maxLife);
        for (const p of particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life += dt;
        }

        drawSnakeBoard(ctx, state, particles, elapsed, isViRef.current, palette);
        raf = requestAnimationFrame(frameSnake);
      };

      const onSnakeKeyDown = (event: KeyboardEvent) => {
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
        const lower = event.key.toLowerCase();

        if (event.key === "ArrowUp" || lower === "w") {
          event.preventDefault();
          pushSnakeDir("up");
        } else if (event.key === "ArrowDown" || lower === "s") {
          event.preventDefault();
          pushSnakeDir("down");
        } else if (event.key === "ArrowLeft" || lower === "a") {
          event.preventDefault();
          pushSnakeDir("left");
        } else if (event.key === "ArrowRight" || lower === "d") {
          event.preventDefault();
          pushSnakeDir("right");
        } else if (lower === "p") {
          event.preventDefault();
          toggleSnakePause();
        } else if (lower === "r" || (event.key === " " && state.over)) {
          event.preventDefault();
          resetSnake();
        } else if (lower === "m") {
          toggleSound();
        } else if (event.key === "Escape") {
          if (window.history.length > 1) {
            router.back();
          } else {
            router.push("/");
          }
        }
      };

      window.addEventListener("keydown", onSnakeKeyDown);
      raf = requestAnimationFrame(frameSnake);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onSnakeKeyDown);
      };
    }

    // ─── Bunny Runner Engine ─────────────────────────────────────────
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
    let lastGroundedAtMs = performance.now();
    let jumpedSinceGround = false;
    let isOver = false;
    let isPaused = false;
    let gameOverAtMs = 0;
    let crashBadge = "";
    let jumpBufferUntilMs = 0;
    let milestoneIdx = 0;
    let nextDynamicMilestone = 1500;
    let milestoneFlash = 0;
    let milestoneBannerText = "";
    let milestoneBannerTimerMs = 0;
    let shakeTimer = 0;
    let dustCooldown = 0;
    let spawnDist = 0;
    let nextSpawnDist = 320;

    let obstacles: RunnerObstacle[] = [];
    let particles: RunnerParticle[] = [];
    const clouds = createInitialClouds();

    queueMicrotask(() => {
      setScore(0);
      setSpeedLabel("1.0x");
      setHitLabel(null);
      setPaused(false);
      setRunning(true);
    });

    const reset = () => {
      points = 0;
      lastReportedScore = 0;
      lastReportedSpeed = "1.0x";
      speed = BASE_SPEED;
      playerBottomY = RUNNER_GROUND_Y;
      velocityY = 0;
      wasAirborne = false;
      lastGroundedAtMs = performance.now();
      jumpedSinceGround = false;
      isOver = false;
      isPaused = false;
      gameOverAtMs = 0;
      crashBadge = "";
      jumpBufferUntilMs = 0;
      milestoneIdx = 0;
      nextDynamicMilestone = 1500;
      milestoneFlash = 0;
      milestoneBannerText = "";
      milestoneBannerTimerMs = 0;
      shakeTimer = 0;
      dustCooldown = 0;
      spawnDist = 0;
      nextSpawnDist = 320;
      obstacles = [];
      particles = [];
      setScore(0);
      setSpeedLabel("1.0x");
      setHitLabel(null);
      setPaused(false);
      setRunning(true);
    };

    const toggleRunnerPause = () => {
      if (isOver) return;
      isPaused = !isPaused;
      setPaused(isPaused);
    };

    const requestJump = () => {
      const now = performance.now();
      if (isOver) {
        if (now - gameOverAtMs >= GAME_OVER_RETRY_COOLDOWN_MS) {
          reset();
        }
        return;
      }
      if (isPaused) {
        isPaused = false;
        setPaused(false);
        return;
      }
      jumpHeldRef.current = true;
      jumpBufferUntilMs = now + JUMP_BUFFER_MS;
    };

    const releaseJump = () => {
      jumpHeldRef.current = false;
      if (!isOver && !isPaused && velocityY < -5.2) {
        velocityY *= 0.56;
      }
    };

    restartRef.current = reset;
    togglePauseRef.current = toggleRunnerPause;
    jumpRequestRef.current = requestJump;
    jumpReleaseRef.current = releaseJump;
    snakeDirRef.current = () => {};

    const frame = (now: number) => {
      const deltaMs = lastNow ? Math.min(now - lastNow, 40) : 16.67;
      const dt = deltaMs / 16.67;
      lastNow = now;
      if (!isPaused) {
        elapsed += dt;
      }

      const palette = getRunnerPalette(isLightRef.current);
      const reducedMotion = motionQuery.matches;

      if (!isOver && !isPaused) {
        points += dt * 0.14;
        speed = Math.min(MAX_SPEED, BASE_SPEED + points / 220);

        const grounded = playerBottomY >= RUNNER_GROUND_Y - 0.5;
        if (grounded) {
          lastGroundedAtMs = now;
          jumpedSinceGround = false;
        }
        const canCoyoteJump = grounded || (!jumpedSinceGround && now - lastGroundedAtMs <= COYOTE_TIME_MS);

        if (canCoyoteJump && now <= jumpBufferUntilMs) {
          velocityY = JUMP_VELOCITY;
          duckHeldRef.current = false;
          jumpedSinceGround = true;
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
        const currentMilestone =
          milestoneIdx < FIXED_MILESTONES.length ? FIXED_MILESTONES[milestoneIdx] : nextDynamicMilestone;
        if (!isOver && intScore >= currentMilestone) {
          if (milestoneIdx < FIXED_MILESTONES.length) {
            milestoneIdx += 1;
          } else {
            nextDynamicMilestone += 500;
          }
          milestoneFlash = 16;
          milestoneBannerText = `MILESTONE ${currentMilestone} · SPEED UP!`;
          milestoneBannerTimerMs = 1500;
          playRunnerSound("milestone", soundEnabledRef.current);
          particles.push(...createAsciiBurst(RUNNER_WIDTH * 0.5, 48, 8, palette.accent, 2.5));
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

      if (!isPaused) {
        if (milestoneFlash > 0) milestoneFlash = Math.max(0, milestoneFlash - dt);
        if (milestoneBannerTimerMs > 0) milestoneBannerTimerMs = Math.max(0, milestoneBannerTimerMs - deltaMs);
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

      if (milestoneBannerTimerMs > 0 && !isOver) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, milestoneBannerTimerMs / 350);
        ctx.font = '800 12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = palette.accent;
        ctx.fillText(milestoneBannerText, RUNNER_WIDTH * 0.5, 42);
        ctx.restore();
      }

      if (isPaused && !isOver) {
        const cardW = 330;
        const cardH = 74;
        const cx = (RUNNER_WIDTH - cardW) * 0.5;
        const cy = 72;
        ctx.fillStyle = palette.overlayBg;
        ctx.strokeStyle = palette.overlayBorder;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cardW, cardH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.font = '800 12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        ctx.fillStyle = palette.accent;
        ctx.fillText(
          isViRef.current ? "TẠM DỪNG · NHẤN P ĐỂ TIẾP TỤC" : "PAUSED · PRESS P TO RESUME",
          RUNNER_WIDTH * 0.5,
          cy + cardH * 0.54
        );
      }

      if (isOver) {
        const cardW = 344;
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
          ? `VA CHẠM ${crashBadge || "BUG"} · SCORE ${Math.floor(points)}`
          : `CRASH · HIT ${crashBadge || "BUG"} · SCORE ${Math.floor(points)}`;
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
      const lower = event.key.toLowerCase();

      if (event.key === " " || event.key === "ArrowUp" || lower === "w") {
        event.preventDefault();
        if (!event.repeat) requestJump();
      } else if (event.key === "ArrowDown" || lower === "s") {
        event.preventDefault();
        duckHeldRef.current = true;
      } else if (lower === "p") {
        event.preventDefault();
        toggleRunnerPause();
      } else if (lower === "r") {
        reset();
      } else if (lower === "m") {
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
      const lower = event.key.toLowerCase();
      if (event.key === " " || event.key === "ArrowUp" || lower === "w") {
        releaseJump();
      } else if (event.key === "ArrowDown" || lower === "s") {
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
  }, [activeGame, router, toggleSound]);

  const displayedBest = activeGame === "snake" ? snakeBest : best;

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
              THINKAI STUDIO · ASCII ARCADE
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
              {activeGame === "runner"
                ? isVi
                  ? "Nhấn nhanh nhảy thấp, giữ phím nhảy cao — né bug ASCII trong lúc tính năng đang hoàn thiện."
                  : "Tap for a short hop or hold to soar — dodge incoming ASCII bugs while features ship."
                : isVi
                  ? "Điều hướng Rắn Terminal thu thập packet DevOps trên lưới 30×10, tránh đụng tường và đuôi."
                  : "Steer Pipe Snake across the 30×10 terminal grid to collect DevOps packets without breaking the pipe."}
            </p>
          </div>

          <div
            className={`flex sm:flex-col items-center sm:items-end gap-4 sm:gap-1 font-mono text-xs tai-tabular ${
              isLight ? "text-neutral-600" : "text-neutral-400"
            }`}
          >
            <p>
              SCORE <strong className={isLight ? "text-black" : "text-white"}>{score}</strong>
            </p>
            <p>
              BEST <strong className={isLight ? "text-sky-700" : "text-sky-300"}>{displayedBest}</strong>
            </p>
            <p>
              {activeGame === "runner" ? "SPEED " : "LEN "}
              <strong className={isLight ? "text-neutral-800" : "text-neutral-200"}>
                {activeGame === "runner" ? speedLabel : snakeLength}
              </strong>
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          role="tablist"
          aria-label={isVi ? "Chọn mini-game" : "Arcade game mode"}
          className={`mb-3 inline-flex items-center gap-1 rounded-xl border p-1 font-mono text-xs ${
            isLight
              ? "border-black/15 bg-white"
              : "border-white/12 bg-white/[0.04]"
          }`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGame === "runner"}
            data-testid="offline-tab-runner"
            onClick={() => setActiveGame("runner")}
            className={`rounded-lg px-3.5 py-1.5 font-semibold cursor-pointer transition-colors ${
              activeGame === "runner"
                ? isLight
                  ? "bg-[#111827] text-white"
                  : "bg-white text-black"
                : isLight
                  ? "text-neutral-600 hover:text-black"
                  : "text-neutral-400 hover:text-white"
            }`}
          >
            {isVi ? "Thỏ ASCII" : "Bunny Runner"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeGame === "snake"}
            data-testid="offline-tab-snake"
            onClick={() => setActiveGame("snake")}
            className={`rounded-lg px-3.5 py-1.5 font-semibold cursor-pointer transition-colors ${
              activeGame === "snake"
                ? isLight
                  ? "bg-[#111827] text-white"
                  : "bg-white text-black"
                : isLight
                  ? "text-neutral-600 hover:text-black"
                  : "text-neutral-400 hover:text-white"
            }`}
          >
            {isVi ? "Rắn Terminal" : "Pipe Snake"}
          </button>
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
              if (activeGame === "snake") {
                swipeOriginRef.current = { x: event.clientX, y: event.clientY };
                if (!running) restartRef.current();
                return;
              }
              jumpRequestRef.current();
            }}
            onPointerUp={(event) => {
              if (activeGame === "snake") {
                const start = swipeOriginRef.current;
                swipeOriginRef.current = null;
                if (!start) return;
                const dx = event.clientX - start.x;
                const dy = event.clientY - start.y;
                if (Math.hypot(dx, dy) >= 24) {
                  if (Math.abs(dx) > Math.abs(dy)) {
                    snakeDirRef.current(dx > 0 ? "right" : "left");
                  } else {
                    snakeDirRef.current(dy > 0 ? "down" : "up");
                  }
                }
                return;
              }
              jumpReleaseRef.current();
            }}
            onPointerCancel={() => {
              swipeOriginRef.current = null;
              jumpReleaseRef.current();
            }}
            tabIndex={0}
            className="block aspect-[3/1] w-full cursor-pointer select-none touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            aria-label={isVi ? "Trò chơi mini-game ASCII ThinkAI" : "ThinkAI ASCII arcade canvas"}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {activeGame === "runner" ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="runner-jump-btn"
                onPointerDown={(event) => {
                  if (event.pointerType !== "mouse") event.preventDefault();
                  jumpRequestRef.current();
                }}
                onPointerUp={() => jumpReleaseRef.current()}
                onPointerLeave={() => jumpReleaseRef.current()}
                onPointerCancel={() => jumpReleaseRef.current()}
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

              <button
                type="button"
                data-testid="runner-pause-btn"
                onClick={() => togglePauseRef.current()}
                aria-pressed={paused}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-bold cursor-pointer select-none transition-colors active:scale-95 ${
                  isLight
                    ? "border-black/20 bg-white text-neutral-800 hover:bg-neutral-100"
                    : "border-white/15 bg-white/[0.05] text-neutral-200 hover:bg-white/[0.12]"
                }`}
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                <span>{paused ? (isVi ? "Tiếp tục (P)" : "Resume (P)") : isVi ? "Tạm dừng (P)" : "Pause (P)"}</span>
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
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  data-testid="snake-left-btn"
                  aria-label="Move left"
                  onClick={() => snakeDirRef.current("left")}
                  className={`inline-flex items-center justify-center rounded-lg border px-3 py-2 font-mono text-xs font-bold cursor-pointer transition-colors active:scale-95 ${
                    isLight
                      ? "border-black/20 bg-white text-neutral-800 hover:bg-neutral-100"
                      : "border-white/15 bg-white/[0.07] text-neutral-200 hover:bg-white/[0.14]"
                  }`}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-testid="snake-up-btn"
                  aria-label="Move up"
                  onClick={() => snakeDirRef.current("up")}
                  className={`inline-flex items-center justify-center rounded-lg border px-3 py-2 font-mono text-xs font-bold cursor-pointer transition-colors active:scale-95 ${
                    isLight
                      ? "border-black/20 bg-white text-neutral-800 hover:bg-neutral-100"
                      : "border-white/15 bg-white/[0.07] text-neutral-200 hover:bg-white/[0.14]"
                  }`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-testid="snake-down-btn"
                  aria-label="Move down"
                  onClick={() => snakeDirRef.current("down")}
                  className={`inline-flex items-center justify-center rounded-lg border px-3 py-2 font-mono text-xs font-bold cursor-pointer transition-colors active:scale-95 ${
                    isLight
                      ? "border-black/20 bg-white text-neutral-800 hover:bg-neutral-100"
                      : "border-white/15 bg-white/[0.07] text-neutral-200 hover:bg-white/[0.14]"
                  }`}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-testid="snake-right-btn"
                  aria-label="Move right"
                  onClick={() => snakeDirRef.current("right")}
                  className={`inline-flex items-center justify-center rounded-lg border px-3 py-2 font-mono text-xs font-bold cursor-pointer transition-colors active:scale-95 ${
                    isLight
                      ? "border-black/20 bg-white text-neutral-800 hover:bg-neutral-100"
                      : "border-white/15 bg-white/[0.07] text-neutral-200 hover:bg-white/[0.14]"
                  }`}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                data-testid="snake-pause-btn"
                onClick={() => togglePauseRef.current()}
                aria-pressed={paused}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-bold cursor-pointer transition-colors active:scale-95 ${
                  isLight
                    ? "border-black/20 bg-white text-neutral-800 hover:bg-neutral-100"
                    : "border-white/15 bg-white/[0.05] text-neutral-200 hover:bg-white/[0.12]"
                }`}
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                <span>{paused ? (isVi ? "Tiếp tục (P)" : "Resume (P)") : isVi ? "Tạm dừng (P)" : "Pause (P)"}</span>
              </button>

              {!running && (
                <button
                  type="button"
                  data-testid="snake-restart-btn"
                  onClick={() => restartRef.current()}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-bold cursor-pointer transition-colors ${
                    isLight
                      ? "border-sky-600/40 bg-sky-50 text-sky-800 hover:bg-sky-100"
                      : "border-sky-300/35 bg-sky-400/15 text-sky-200 hover:bg-sky-400/25"
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isVi ? "Chơi lại (R)" : "Restart (R)"}</span>
                </button>
              )}
            </div>
          )}

          <p className={`font-mono text-xs ${isLight ? "text-neutral-600" : "text-neutral-400"}`}>
            {activeGame === "runner"
              ? isVi
                ? "Space / ↑ nhảy (giữ = nhảy cao) · ↓ cúi · P dừng · M tiếng · R chơi lại"
                : "Space / ↑ jump (hold = higher) · ↓ duck · P pause · M mute · R restart"
              : isVi
                ? "↑↓←→ / WASD hoặc vuốt để lái · P dừng · M tiếng · R chơi lại"
                : "↑↓←→ / WASD or swipe to steer · P pause · M mute · R restart"}
          </p>
        </div>

        <span className="sr-only" aria-live="polite">
          {isVi ? `Điểm ${score}, cao nhất ${displayedBest}` : `Score ${score}, best ${displayedBest}`}
        </span>
      </section>
    </main>
  );
}

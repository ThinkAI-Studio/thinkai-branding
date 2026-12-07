export type MascotPose = "run1" | "run2" | "jump" | "duck" | "crash";

export type ObstacleKind = "404" | "500" | "429" | "504" | "BUG" | "NUL" | "OOM" | "CORS";

export interface RunnerObstacle {
  x: number;
  width: number;
  height: number;
  yOffsetFromGround: number;
  label: string;
  badge: string;
  kind: ObstacleKind;
  aerial: boolean;
}

export interface RunnerParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  glyph: string;
  color: string;
}

export interface ParallaxCloud {
  x: number;
  y: number;
  text: string;
  speedFactor: number;
}

export interface RunnerThemePalette {
  bg: string;
  grid: string;
  scanlineTint: string;
  horizon: string;
  pebble: string;
  cloud: string;
  accent: string;
  mascotFill: string;
  mascotStroke: string;
  mascot: string;
  blush: string;
  eye: string;
  groundBoxBg: string;
  groundBoxBorder: string;
  groundBoxText: string;
  aerialBoxBg: string;
  aerialBoxBorder: string;
  aerialBoxText: string;
  overlayBg: string;
  overlayBorder: string;
  overlayTitle: string;
  overlaySub: string;
}

export const RUNNER_WIDTH = 900;
export const RUNNER_HEIGHT = 300;
export const RUNNER_GROUND_Y = 244;

export const MASCOT_X = 48;
export const MASCOT_STAND_W = 86;
export const MASCOT_STAND_H = 76;
export const MASCOT_DUCK_W = 88;
export const MASCOT_DUCK_H = 44;

const SPRITE_FONT =
  '700 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';
const OBSTACLE_FONT =
  '700 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

const MASCOT_SPRITES: Record<MascotPose, readonly string[]> = {
  run1: [
    "     (\\ (\\     ",
    "     || ||     ",
    "  .-' - - '-.  ",
    " /  o  w  o  \\ ",
    "-( ///   /// )-",
    "  '-._____.-'  ",
    "     u   v     ",
  ],
  run2: [
    "     (\\ (\\     ",
    "     || ||     ",
    "  .-' - - '-.  ",
    " /  o  v  o  \\ ",
    "-( ///   /// )-",
    "  '-._____.-'  ",
    "     v   u     ",
  ],
  jump: [
    "     (\\ (\\     ",
    "     || ||     ",
    "  .-' - - '-.  ",
    "\\(  ^  v  ^  )/",
    "  (///   ///)  ",
    "  '-._____.-'  ",
    "    /     \\    ",
  ],
  duck: [
    "  .-'-----'-.==",
    " /  -  w  -  \\ ",
    "-( ///   /// )-",
    "  '---------'  ",
  ],
  crash: [
    "     (\\ (\\     ",
    "     || ||     ",
    "  .-' ~ ~ '-.  ",
    " /  x  _  x  \\ ",
    "-( /// ! /// )-",
    "  '-._____.-'  ",
    '     "   "     ',
  ],
};

const PONYTAIL_GLYPHS = ["$", ">", "~", ".", ":", "*", "!"] as const;

export function getRunnerPalette(isLight: boolean): RunnerThemePalette {
  if (isLight) {
    return {
      bg: "#faf6ee",
      grid: "rgba(38, 35, 30, 0.08)",
      scanlineTint: "rgba(2, 132, 199, 0.08)",
      horizon: "rgba(38, 35, 30, 0.48)",
      pebble: "rgba(38, 35, 30, 0.32)",
      cloud: "rgba(112, 105, 93, 0.45)",
      accent: "#0284c7",
      mascotFill: "rgba(255, 251, 235, 0.96)",
      mascotStroke: "rgba(28, 25, 23, 0.25)",
      mascot: "#1c1917",
      blush: "#e11d48",
      eye: "#0f172a",
      groundBoxBg: "rgba(254, 226, 226, 0.94)",
      groundBoxBorder: "#c2410c",
      groundBoxText: "#9a3412",
      aerialBoxBg: "rgba(254, 243, 199, 0.94)",
      aerialBoxBorder: "#b45309",
      aerialBoxText: "#92400e",
      overlayBg: "rgba(250, 246, 238, 0.92)",
      overlayBorder: "rgba(38, 35, 30, 0.3)",
      overlayTitle: "#9a3412",
      overlaySub: "#26231e",
    };
  }

  return {
    bg: "#080b12",
    grid: "rgba(111, 144, 184, 0.12)",
    scanlineTint: "rgba(56, 189, 248, 0.06)",
    horizon: "rgba(148, 163, 184, 0.65)",
    pebble: "rgba(148, 163, 184, 0.5)",
    cloud: "rgba(125, 211, 252, 0.26)",
    accent: "#38bdf8",
    mascotFill: "rgba(254, 243, 199, 0.08)",
    mascotStroke: "rgba(254, 243, 199, 0.18)",
    mascot: "#fef3c7",
    blush: "#fda4af",
    eye: "#ffffff",
    groundBoxBg: "rgba(127, 29, 29, 0.38)",
    groundBoxBorder: "#f97362",
    groundBoxText: "#ffe4df",
    aerialBoxBg: "rgba(120, 53, 15, 0.42)",
    aerialBoxBorder: "#f59e0b",
    aerialBoxText: "#fde68a",
    overlayBg: "rgba(8, 11, 18, 0.88)",
    overlayBorder: "rgba(56, 189, 248, 0.4)",
    overlayTitle: "#fda4af",
    overlaySub: "#f1f5f9",
  };
}

function getCharColor(
  pose: MascotPose,
  row: number,
  col: number,
  ch: string,
  palette: RunnerThemePalette
): string {
  const isDuck = pose === "duck";

  if (!isDuck && row === 1 && (col === 6 || col === 8) && ch === "|") {
    return palette.blush;
  }

  const blushRow = isDuck ? 2 : 4;
  if (row === blushRow && ch === "/") {
    return palette.blush;
  }

  const faceRow = isDuck ? 1 : 3;
  if (row === faceRow && col === 7 && (ch === "w" || ch === "v" || ch === "_")) {
    return palette.blush;
  }
  if (pose === "crash" && row === 4 && col === 7 && ch === "!") {
    return palette.blush;
  }

  if (row === faceRow && (col === 4 || col === 10)) {
    if (pose === "crash") return palette.blush;
    return palette.eye;
  }

  return palette.mascot;
}

export function drawAsciiMascot(
  ctx: CanvasRenderingContext2D,
  pose: MascotPose,
  x: number,
  bottomY: number,
  palette: RunnerThemePalette
): void {
  const lines = MASCOT_SPRITES[pose];
  const isDuck = pose === "duck";
  const boxW = isDuck ? MASCOT_DUCK_W : MASCOT_STAND_W;
  const boxH = isDuck ? MASCOT_DUCK_H : MASCOT_STAND_H;
  const topY = bottomY - boxH;
  const lineStep = 10.6;

  ctx.save();
  ctx.fillStyle = palette.mascotFill;
  ctx.strokeStyle = palette.mascotStroke;
  ctx.lineWidth = 1;
  const bodyTop = isDuck ? topY + 2 : topY + 20;
  const bodyHeight = Math.max(24, bottomY - bodyTop - (isDuck ? 2 : 8));
  ctx.beginPath();
  ctx.roundRect(x + 8, bodyTop, boxW - 16, bodyHeight, 16);
  ctx.fill();
  ctx.stroke();

  ctx.font = SPRITE_FONT;
  ctx.textBaseline = "top";
  const charW = ctx.measureText("M").width;
  const spriteDrawW = charW * 15;
  const originX = x + (boxW - spriteDrawW) * 0.5;
  const originY = topY + 2;

  for (let row = 0; row < lines.length; row++) {
    const line = lines[row];
    const py = originY + row * lineStep;
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === " ") continue;
      ctx.fillStyle = getCharColor(pose, row, col, ch, palette);
      ctx.fillText(ch, originX + col * charW, py);
    }
  }
  ctx.restore();
}

export function createInitialClouds(): ParallaxCloud[] {
  return [
    { x: 140, y: 42, text: "· ~ { } ~ ·", speedFactor: 0.22 },
    { x: 430, y: 68, text: ":: + / ::", speedFactor: 0.16 },
    { x: 740, y: 36, text: "· < $ > ·", speedFactor: 0.25 },
  ];
}

export function spawnRunnerObstacle(
  ctx: CanvasRenderingContext2D,
  score: number
): RunnerObstacle {
  ctx.save();
  ctx.font = OBSTACLE_FONT;

  const canSpawnAerial = score >= 50 && Math.random() < 0.28;
  if (canSpawnAerial) {
    const isOom = Math.random() < 0.5;
    const kind: ObstacleKind = isOom ? "OOM" : "CORS";
    const sample = isOom ? "~<OOM>~" : "\\/CORS\\/";
    const badge = isOom ? "<OOM>" : "<CORS>";
    const measured = Math.ceil(ctx.measureText(sample).width);
    ctx.restore();
    return {
      x: RUNNER_WIDTH + 24,
      width: Math.max(isOom ? 54 : 56, measured + 10),
      height: 22,
      yOffsetFromGround: isOom ? 46 : 48,
      label: kind,
      badge,
      kind,
      aerial: true,
    };
  }

  const specs: ReadonlyArray<{
    kind: ObstacleKind;
    badge: string;
    sample: string;
    width: number;
    height: number;
  }> = [
    { kind: "404", badge: "[404]", sample: "|404|", width: 40, height: 38 },
    { kind: "500", badge: "[500]", sample: "+---+", width: 44, height: 36 },
    { kind: "429", badge: "[429]", sample: "/\\/\\/\\", width: 48, height: 26 },
    { kind: "504", badge: "[504]", sample: "\\504/", width: 42, height: 38 },
    { kind: "BUG", badge: "[BUG]", sample: "\\(oo)/", width: 44, height: 24 },
    { kind: "NUL", badge: "[NUL]", sample: "{~!~}", width: 44, height: 32 },
  ];

  const pick = specs[Math.floor(Math.random() * specs.length)];
  const measured = Math.ceil(ctx.measureText(pick.sample).width);
  ctx.restore();

  return {
    x: RUNNER_WIDTH + 24,
    width: Math.max(pick.width, measured + 10),
    height: pick.height,
    yOffsetFromGround: 0,
    label: pick.kind,
    badge: pick.badge,
    kind: pick.kind,
    aerial: false,
  };
}

function getObstacleLines(kind: ObstacleKind, elapsed: number): readonly string[] {
  const frame = Math.floor(elapsed / 8) % 2;
  switch (kind) {
    case "404":
      return ["/\\", "|404|", "/___\\"];
    case "500":
      return ["+---+", "|500|", "|#:#|"];
    case "429":
      return ["/\\/\\/\\", "[429]"];
    case "504":
      return ["\\504/", " ):( ", "/___\\"];
    case "BUG":
      return ["\\(oo)/", frame === 0 ? "/ \\/ \\" : "\\ /\\ /"];
    case "NUL":
      return ["{~!~}", "|NUL|", "+---+"];
    case "OOM":
      return [frame === 0 ? "~<OOM>~" : "=<OOM>="];
    case "CORS":
      return [frame === 0 ? "\\/CORS\\/" : "/\\CORS/\\"];
  }
}

export function drawAsciiObstacle(
  ctx: CanvasRenderingContext2D,
  obstacle: RunnerObstacle,
  elapsed: number,
  palette: RunnerThemePalette
): void {
  const topY = RUNNER_GROUND_Y - obstacle.yOffsetFromGround - obstacle.height;
  const x = obstacle.x;
  const w = obstacle.width;
  const h = obstacle.height;

  ctx.save();
  ctx.fillStyle = obstacle.aerial ? palette.aerialBoxBg : palette.groundBoxBg;
  ctx.strokeStyle = obstacle.aerial ? palette.aerialBoxBorder : palette.groundBoxBorder;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(x + 0.5, topY + 0.5, w - 1, h - 1, 5);
  ctx.fill();
  ctx.stroke();

  const lines = getObstacleLines(obstacle.kind, elapsed);
  ctx.font = OBSTACLE_FONT;
  ctx.fillStyle = obstacle.aerial ? palette.aerialBoxText : palette.groundBoxText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const lineStep = Math.min(11, (h - 4) / Math.max(1, lines.length));
  const blockH = (lines.length - 1) * lineStep;
  const startY = topY + h * 0.5 - blockH * 0.5;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x + w * 0.5, startY + i * lineStep);
  }
  ctx.restore();
}

export function createAsciiBurst(
  x: number,
  y: number,
  count: number,
  color: string,
  spreadY = 3.2
): RunnerParticle[] {
  const out: RunnerParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / Math.max(1, count) + Math.random() * 0.4;
    const mag = 1.2 + Math.random() * 2.6;
    out.push({
      x,
      y,
      vx: Math.cos(angle) * mag - 0.6,
      vy: Math.sin(angle) * mag * 0.7 - Math.random() * spreadY * 0.5,
      life: 0,
      maxLife: 18 + Math.random() * 14,
      glyph: PONYTAIL_GLYPHS[i % PONYTAIL_GLYPHS.length],
      color,
    });
  }
  return out;
}

let sharedAudioCtx: AudioContext | null = null;

export function playRunnerSound(
  kind: "jump" | "milestone" | "crash",
  enabled: boolean
): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtor();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);

    if (kind === "jump") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.095);
    } else if (kind === "milestone") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(783.99, now + 0.07);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.18);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  } catch {
    // Ignore Web Audio blocks when browser disallows audio context
  }
}

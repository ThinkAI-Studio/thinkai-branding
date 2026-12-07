import {
  RUNNER_HEIGHT,
  RUNNER_WIDTH,
  createAsciiBurst,
  type RunnerParticle,
  type RunnerThemePalette,
} from "@/components/platform/offline-runner-engine";

export type SnakeDir = "up" | "down" | "left" | "right";
export type SnakeCrashReason = "WALL" | "SELF" | null;

export interface SnakePoint {
  x: number;
  y: number;
}

export interface SnakePacket extends SnakePoint {
  glyph: string;
}

export interface SnakeGameState {
  segments: SnakePoint[];
  dir: SnakeDir;
  queue: SnakeDir[];
  packet: SnakePacket;
  score: number;
  eatCount: number;
  tickMs: number;
  paused: boolean;
  over: boolean;
  crashReason: SnakeCrashReason;
}

export const SNAKE_COLS = 30;
export const SNAKE_ROWS = 10;
export const SNAKE_TILE = RUNNER_WIDTH / SNAKE_COLS; // 30px
const PACKET_GLYPHS = ["$", "{}", "<>", "OK", "200"] as const;

const OPPOSITE_DIR: Record<SnakeDir, SnakeDir> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const DIR_DELTA: Record<SnakeDir, SnakePoint> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function spawnPacket(occupied: readonly SnakePoint[], indexSeed: number): SnakePacket {
  const taken = new Set(occupied.map((seg) => `${seg.x},${seg.y}`));
  const freeCells: SnakePoint[] = [];
  for (let y = 0; y < SNAKE_ROWS; y++) {
    for (let x = 0; x < SNAKE_COLS; x++) {
      if (!taken.has(`${x},${y}`)) {
        freeCells.push({ x, y });
      }
    }
  }
  const chosen =
    freeCells.length > 0
      ? freeCells[Math.floor(Math.random() * freeCells.length)]
      : { x: 0, y: 0 };

  return {
    x: chosen.x,
    y: chosen.y,
    glyph: PACKET_GLYPHS[indexSeed % PACKET_GLYPHS.length],
  };
}

export function createInitialSnakeState(): SnakeGameState {
  const initialSegments: SnakePoint[] = [
    { x: 9, y: 5 },
    { x: 8, y: 5 },
    { x: 7, y: 5 },
    { x: 6, y: 5 },
  ];
  return {
    segments: initialSegments,
    dir: "right",
    queue: [],
    packet: spawnPacket(initialSegments, 0),
    score: 0,
    eatCount: 0,
    tickMs: 135,
    paused: false,
    over: false,
    crashReason: null,
  };
}

export function enqueueSnakeDirection(state: SnakeGameState, nextDir: SnakeDir): void {
  if (state.over || state.paused) return;
  if (state.queue.length >= 2) return;
  const baseline = state.queue.length > 0 ? state.queue[state.queue.length - 1] : state.dir;
  if (nextDir === baseline || OPPOSITE_DIR[baseline] === nextDir) return;
  state.queue.push(nextDir);
}

export function stepSnakeState(
  state: SnakeGameState,
  palette: RunnerThemePalette
): { ate: boolean; crashed: boolean; burst: RunnerParticle[] } {
  if (state.over || state.paused) {
    return { ate: false, crashed: false, burst: [] };
  }

  const nextDir = state.queue.shift() ?? state.dir;
  state.dir = nextDir;

  const head = state.segments[0];
  const delta = DIR_DELTA[nextDir];
  const nextHead: SnakePoint = { x: head.x + delta.x, y: head.y + delta.y };

  if (nextHead.x < 0 || nextHead.x >= SNAKE_COLS || nextHead.y < 0 || nextHead.y >= SNAKE_ROWS) {
    state.over = true;
    state.crashReason = "WALL";
    const burst = createAsciiBurst(
      (head.x + 0.5) * SNAKE_TILE,
      (head.y + 0.5) * SNAKE_TILE,
      12,
      palette.blush,
      4.2
    );
    return { ate: false, crashed: true, burst };
  }

  const willEat = nextHead.x === state.packet.x && nextHead.y === state.packet.y;
  const bodyToCheck = willEat ? state.segments : state.segments.slice(0, -1);
  if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
    state.over = true;
    state.crashReason = "SELF";
    const burst = createAsciiBurst(
      (nextHead.x + 0.5) * SNAKE_TILE,
      (nextHead.y + 0.5) * SNAKE_TILE,
      12,
      palette.blush,
      4.2
    );
    return { ate: false, crashed: true, burst };
  }

  state.segments.unshift(nextHead);
  if (!willEat) {
    state.segments.pop();
    return { ate: false, crashed: false, burst: [] };
  }

  state.score += 10;
  state.eatCount += 1;
  state.tickMs = Math.max(78, 135 - Math.floor(state.eatCount * 2.5));
  const burst = createAsciiBurst(
    (state.packet.x + 0.5) * SNAKE_TILE,
    (state.packet.y + 0.5) * SNAKE_TILE,
    8,
    palette.accent,
    2.8
  );
  state.packet = spawnPacket(state.segments, state.eatCount);
  return { ate: true, crashed: false, burst };
}

export function drawSnakeBoard(
  ctx: CanvasRenderingContext2D,
  state: SnakeGameState,
  particles: readonly RunnerParticle[],
  elapsed: number,
  isVi: boolean,
  palette: RunnerThemePalette
): void {
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, RUNNER_WIDTH, RUNNER_HEIGHT);

  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  for (let c = 0; c <= SNAKE_COLS; c++) {
    const x = c * SNAKE_TILE;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, RUNNER_HEIGHT);
    ctx.stroke();
  }
  for (let r = 0; r <= SNAKE_ROWS; r++) {
    const y = r * SNAKE_TILE;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(RUNNER_WIDTH, y);
    ctx.stroke();
  }

  // Draw rotating DevOps packet target
  const px = state.packet.x * SNAKE_TILE;
  const py = state.packet.y * SNAKE_TILE;
  const pulse = 0.85 + 0.15 * Math.sin(elapsed * 0.25);

  ctx.save();
  ctx.fillStyle = palette.aerialBoxBg;
  ctx.strokeStyle = palette.aerialBoxBorder;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = pulse;
  ctx.beginPath();
  ctx.roundRect(px + 3, py + 4, SNAKE_TILE - 6, SNAKE_TILE - 8, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.aerialBoxText;
  ctx.font = '800 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.packet.glyph, px + SNAKE_TILE * 0.5, py + SNAKE_TILE * 0.52);
  ctx.restore();

  // Draw ASCII Pipe Snake segments
  ctx.save();
  ctx.font = '800 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = state.segments.length - 1; i >= 0; i--) {
    const seg = state.segments[i];
    const sx = seg.x * SNAKE_TILE;
    const sy = seg.y * SNAKE_TILE;
    const isHead = i === 0;
    const isTail = i === state.segments.length - 1;

    ctx.fillStyle = isHead
      ? palette.accent
      : state.over
        ? palette.groundBoxBg
        : palette.mascotFill;
    ctx.strokeStyle = isHead
      ? palette.accent
      : state.over
        ? palette.groundBoxBorder
        : palette.mascotStroke;
    ctx.lineWidth = isHead ? 1.5 : 1;

    ctx.beginPath();
    ctx.roundRect(sx + 2, sy + 3, SNAKE_TILE - 4, SNAKE_TILE - 6, isHead ? 7 : 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isHead ? palette.bg : palette.mascot;
    const glyph = isHead ? (state.over ? "[x]" : "[@]") : isTail ? "[~]" : i % 2 === 0 ? "[#]" : "[=]";
    ctx.fillText(glyph, sx + SNAKE_TILE * 0.5, sy + SNAKE_TILE * 0.52);
  }
  ctx.restore();

  // Particles
  ctx.save();
  ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillText(p.glyph, p.x, p.y);
  }
  ctx.restore();

  if (state.paused && !state.over) {
    const cardW = 330;
    const cardH = 74;
    const cx = (RUNNER_WIDTH - cardW) * 0.5;
    const cy = (RUNNER_HEIGHT - cardH) * 0.5;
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
    ctx.fillText(isVi ? "TẠM DỪNG · NHẤN P ĐỂ TIẾP TỤC" : "PAUSED · PRESS P TO RESUME", RUNNER_WIDTH * 0.5, cy + cardH * 0.52);
  }

  if (state.over) {
    const cardW = 340;
    const cardH = 92;
    const cx = (RUNNER_WIDTH - cardW) * 0.5;
    const cy = (RUNNER_HEIGHT - cardH) * 0.5;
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
    const reasonText =
      state.crashReason === "SELF"
        ? isVi ? "TỰ ĐỤNG ĐUÔI" : "HIT SELF"
        : isVi ? "ĐỤNG TƯỜNG" : "HIT WALL";
    ctx.fillText(
      isVi
        ? `ĐỨT PIPE · ${reasonText} · SCORE ${state.score}`
        : `PIPE BROKEN · ${reasonText} · SCORE ${state.score}`,
      RUNNER_WIDTH * 0.5,
      cy + 30
    );

    ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.fillStyle = palette.overlaySub;
    ctx.fillText(
      isVi ? "NHẤN SPACE / R ĐỂ CHƠI LẠI" : "PRESS SPACE OR R TO RETRY",
      RUNNER_WIDTH * 0.5,
      cy + 60
    );
  }
}

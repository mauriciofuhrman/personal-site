export const W = 40;
export const H = 17;

type Grid = string[][];
type Scene = { dur: number; caption: string; draw: (g: Grid, t: number) => void };

const TR = 0.8;

const blank = (): Grid => Array.from({ length: H }, () => Array(W).fill(" "));

const put = (g: Grid, x: number, y: number, c: string) => {
  const cx = Math.round(x);
  const cy = Math.round(y);
  if (c !== " " && cx >= 0 && cx < W && cy >= 0 && cy < H) g[cy][cx] = c;
};

const text = (g: Grid, x: number, y: number, s: string) => [...s].forEach((c, i) => put(g, x + i, y, c));

const sprite = (g: Grid, x: number, y: number, lines: string[]) =>
  lines.forEach((l, j) => text(g, x, y + j, l));

const solid = (g: Grid, x: number, y: number, lines: string[]) =>
  lines.forEach((l, j) => {
    const a = l.search(/\S/);
    const b = l.trimEnd().length;
    for (let i = a; i < b; i++) {
      const cx = Math.round(x + i);
      const cy = Math.round(y + j);
      if (cx >= 0 && cx < W && cy >= 0 && cy < H) g[cy][cx] = l[i];
    }
  });

const hash = (x: number, y: number, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => {
  const c = clamp(v);
  return c * c * (3 - 2 * c);
};

const stars = (g: Grid, t: number, density = 0.035) => {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (hash(x, y, 7) < density) put(g, x, y, hash(x, y, Math.floor(t * 3)) < 0.12 ? "+" : ".");
    }
};

const GROUND = H - 1;

const ROCKET = [" /\\ ", " || ", " || ", " || ", " || ", " || ", "/||\\"];

const launch: Scene = {
  dur: 4.8,
  caption: "t-0 · liftoff",
  draw(g, t) {
    stars(g, t, 0.02);
    text(g, 0, GROUND, "_".repeat(W));
    const rx = 18;
    const lift = t < 1.3 ? 0 : 2.6 * (t - 1.3) ** 2;
    const top = GROUND - ROCKET.length - lift;
    const bottom = top + ROCKET.length - 1;

    for (let y = GROUND - 9; y < GROUND; y++) put(g, 14, y, "H");
    put(g, 13, GROUND - 1, "/");
    put(g, 15, GROUND - 1, "\\");
    if (t < 1.0) text(g, 15, GROUND - 6, "===");
    else if (t < 1.3) text(g, 15, GROUND - 6, "=");

    if (t > 0.9) {
      const w = Math.min(15, (t - 0.9) * 9);
      for (let row = 0; row < 3; row++) {
        const rw = w * (1 - row * 0.3);
        for (let x = -rw; x <= rw; x++) {
          const edge = Math.abs(x) / Math.max(1, rw);
          if (hash(Math.round(x), row, Math.floor(t * 6)) > edge * 0.9)
            put(g, rx + 1.5 + x, GROUND - 1 - row, "oO@0"[Math.floor(hash(Math.round(x), row, 3) * 4)]);
        }
      }
    }

    if (t > 0.7) {
      for (let y = bottom + 1; y < GROUND - 1 && y < H; y++) {
        const d = y - bottom;
        const c = d === 1 ? ["VV", "vv", "WW"][Math.floor(t * 12) % 3] : d < 4 ? "||" : d < 7 ? "::" : "..";
        if (d < 10 || hash(d, 1, Math.floor(t * 8)) < 0.5) text(g, rx + 1, y, c);
      }
    }

    solid(g, rx, top, ROCKET);

    const cd = t < 0.4 ? "T-3" : t < 0.8 ? "T-2" : t < 1.2 ? "T-1" : t < 2.8 ? "LIFTOFF" : "";
    text(g, 1, 1, cd);
  },
};

const earth = (g: Grid, t: number) => {
  const cx = W / 2;
  const cy = H + 26;
  const R = 60;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - cx, (y - cy) * 2);
      if (d > R) continue;
      if (d > R - 1.6) {
        put(g, x, y, "-");
        continue;
      }
      const u = x + t * 2.5;
      const land = Math.sin(u * 0.33) + Math.sin(y * 1.3 + u * 0.11) > 0.7;
      put(g, x, y, land ? (hash(x, y, 2) < 0.5 ? "#" : "%") : hash(x, y, 1) < 0.35 ? ":" : ".");
    }
};

const orbit: Scene = {
  dur: 5.2,
  caption: "2023 · amazon / project kuiper",
  draw(g, t) {
    stars(g, t);
    earth(g, t);
    const ocx = W / 2;
    const ocy = 6;
    const orx = 15;
    const ory = 4;
    const th0 = 3.9;
    const sx = (th: number) => ocx + orx * Math.cos(th);
    const sy = (th: number) => ocy + ory * Math.sin(th);

    const deploy = 1.9;
    const stageX = -6 + ease(t / deploy) * (sx(th0) + 2);
    const stageY = sy(th0) + 1;
    if (t < deploy) {
      text(g, stageX - 2, stageY, "==[###)");
      if (t > deploy - 0.5) put(g, stageX - 3, stageY, "-");
    } else {
      const dt = t - deploy;
      const drift = dt * 2.2;
      text(g, stageX - 2 - drift, stageY + dt * 0.6, "==[");
      put(g, stageX + 3 + drift * 0.5, stageY - dt * 0.8, ")");
      const th = th0 + dt * 1.15;
      for (let k = 1; k < 18; k++) {
        const tt = th - k * 0.08;
        if (tt < th0) break;
        if (k % 2 === 0) put(g, sx(tt), sy(tt), "·");
      }
      text(g, sx(th) - 2, sy(th), "=[#]=");
      if (dt < 1.0) text(g, 1, 1, "SAT SEP");
    }
  },
};

const goldman: Scene = {
  dur: 4.6,
  caption: "2024–25 · goldman sachs",
  draw(g, t) {
    const tick = " goldman sachs · 200 west st · new york ·";
    const off = Math.floor(t * 8);
    for (let x = 0; x < W; x++) put(g, x, 0, tick[(x + off) % tick.length]);
    text(g, 0, 1, "-".repeat(W));

    text(g, 0, GROUND, "_".repeat(W));
    const bg = [
      [1, 4, 6],
      [6, 3, 4],
      [29, 4, 7],
      [34, 5, 5],
    ];
    for (const [bx, bw, bh] of bg) {
      const vis = Math.min(bh, Math.floor(t * 10));
      for (let j = 0; j < vis; j++) {
        const y = GROUND - 1 - j;
        put(g, bx, y, "|");
        put(g, bx + bw, y, "|");
        for (let x = bx + 1; x < bx + bw; x++) put(g, x, y, j === bh - 1 ? "_" : hash(x, y, 5) < 0.3 ? "." : " ");
      }
    }

    const steps = [
      [GROUND - 1, 7, 6],
      [GROUND - 7, 5, 4],
      [GROUND - 11, 4, 3],
    ];
    const total = 13;
    const vis = Math.min(total, Math.floor(t * 9));
    const cx = 20;
    let row = 0;
    for (const [base, half, rows] of steps) {
      for (let j = 0; j < rows; j++, row++) {
        if (row >= vis) break;
        const y = base - j;
        put(g, cx - half, y, "|");
        put(g, cx + half, y, "|");
        for (let x = cx - half + 1; x < cx + half; x++) {
          const lit = hash(x, y, Math.floor(t * 2.5)) < 0.18;
          put(g, x, y, (x - cx) % 2 === 0 ? (lit ? "#" : ":") : " ");
        }
      }
      if (row < vis && row >= rows - 1) text(g, cx - half, base - rows, "_".repeat(half * 2 + 1));
    }
    if (vis >= total) {
      text(g, cx - 4, GROUND - 14, "_".repeat(9));
      put(g, cx, GROUND - 15, "|");
    }
  },
};

const BALL = [
  [" .--. ", "(#  #)", " '--' "],
  [" .--. ", "( ## )", " '--' "],
];

const soccer: Scene = {
  dur: 3.8,
  caption: "kickoff",
  draw(g, t) {
    for (let x = 0; x < W; x++) put(g, x, GROUND, x % 3 === 0 ? "," : "_");
    const gx = 31;
    const gt = GROUND - 7;
    const hit = t > 2.5;
    text(g, gx, gt, "_".repeat(W - gx));
    for (let y = gt + 1; y < GROUND; y++) {
      put(g, gx, y, "|");
      for (let x = gx + 1; x < W; x++) {
        const bulge = hit && x > W - 4 ? 1 : 0;
        if ((x + y + bulge) % 2 === 0) put(g, x, y, "+");
      }
    }
    const p = clamp((t - 0.2) / 2.4);
    const bx = 4 + p * 31;
    const bounce = Math.abs(Math.sin(Math.PI * p * 2.5)) * 8 * (1 - p * 0.6);
    solid(g, bx - 3, GROUND - 3 - bounce, BALL[Math.floor(bx / 2) % 2]);
    if (hit && Math.floor(t * 6) % 2 === 0) text(g, 13, 2, "G O A L");
  },
};

const prices = (() => {
  const out: number[] = [];
  let v = 48;
  for (let i = 0; i < 34; i++) {
    v += (hash(i, 9, 4) - 0.38) * 4;
    v = clamp(v, 35, 78);
    out.push(v);
  }
  return out;
})();

const kalshi: Scene = {
  dur: 5.6,
  caption: "2026– · kalshi trading",
  draw(g, t) {
    const L = 1;
    const R = W - 2;
    const T = 0;
    const B = H - 1;
    text(g, L, T, "+" + "-".repeat(R - L - 1) + "+");
    text(g, L, B, "+" + "-".repeat(R - L - 1) + "+");
    for (let y = T + 1; y < B; y++) {
      put(g, L, y, "|");
      put(g, R, y, "|");
    }
    text(g, L + 2, T + 1, "kalshi · soccer");
    text(g, L + 2, T + 2, "(o) Will Inter Miami win?");
    text(g, L + 1, T + 3, "-".repeat(R - L - 1));

    const top = T + 4;
    const rows = 7;
    const n = Math.min(prices.length, Math.floor(t * 9));
    const lo = 30;
    const hi = 80;
    const marks = ["_", ".", "-", "'"];
    for (let i = 0; i < n; i++) {
      const v = (prices[i] - lo) / (hi - lo);
      const lv = Math.floor(v * rows * 4);
      const r = Math.floor(lv / 4);
      put(g, L + 2 + i, top + rows - 1 - r, marks[lv % 4]);
    }
    for (let y = top; y < top + rows; y++) put(g, R - 1, y, ":");
    const cur = Math.round(prices[Math.max(0, n - 1)]);
    text(g, L + 2, top + rows + 1, `[ YES ${cur}¢ ]`);
    text(g, L + 17, top + rows + 1, `[ NO ${100 - cur}¢ ]`);
    if (n >= prices.length && Math.floor(t * 4) % 2 === 0) put(g, L + 14, top + rows + 1, "▲");
    text(g, L + 2, top + rows + 3, `vol ${(1200 + n * 37).toLocaleString("en-US")}`);
  },
};

export const SCENES: Scene[] = [launch, orbit, goldman, soccer, kalshi];
export const TOTAL = SCENES.reduce((s, sc) => s + sc.dur - TR, 0);

const render = (scene: Scene, t: number) => {
  const g = blank();
  scene.draw(g, t);
  return g;
};

export function frame(time: number): { art: string; caption: string } {
  let t = ((time % TOTAL) + TOTAL) % TOTAL;
  let i = 0;
  while (t > SCENES[i].dur - TR) {
    t -= SCENES[i].dur - TR;
    i = (i + 1) % SCENES.length;
  }
  const cur = SCENES[i];
  let g: Grid;
  let caption = cur.caption;
  const prev = SCENES[(i + SCENES.length - 1) % SCENES.length];
  if (t < TR && time >= TR) {
    const p = t / TR;
    const a = render(prev, prev.dur - TR + t);
    const b = render(cur, t);
    g = blank();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const n = (x / W) * 0.85 + hash(x, y, i) * 0.15;
        const d = n - p * 1.1 + 0.05;
        g[y][x] = Math.abs(d) < 0.03 ? (hash(x, y, 11) < 0.5 ? ":" : ".") : d < 0 ? b[y][x] : a[y][x];
      }
    if (p < 0.5) caption = prev.caption;
  } else {
    g = render(cur, t);
  }
  return { art: g.map((r) => r.join("")).join("\n"), caption };
}

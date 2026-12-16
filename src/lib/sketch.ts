export const CYCLE = 23.8;
export const REST = 3.2;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v: number) => {
  const c = clamp(v);
  return c * c * (3 - 2 * c);
};
export const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));

const nums = (s?: string | null) => (s ? s.split(" ").map(Number) : null);

export const strokeAt = (t: number, d: string, u?: string | null) => {
  const [a, b] = nums(d)!;
  const out = nums(u);
  return clamp(1 - span(t, a, b) + (out ? span(t, out[0], out[1]) : 0));
};

export const fadeAt = (t: number, o: string) => {
  const [a, b, c, d] = nums(o)!;
  return span(t, a, b) * (c === undefined ? 1 : 1 - span(t, c, d));
};

const CAPTIONS: [number, string][] = [
  [0, "t-0 · liftoff"],
  [6.0, "2023 · amazon / project kuiper"],
  [11.9, "2024–25 · goldman sachs"],
  [17.5, "2025–present · kalshi trading"],
];
export const captionAt = (t: number) => CAPTIONS.filter(([s]) => t >= s).pop()![1];

export const hash = (x: number, y: number, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export const HIST = 23;
export const GOAL_I = 28;
export const PRICES = (() => {
  const out: number[] = [];
  let v = 44;
  for (let i = 0; i <= GOAL_I; i++) {
    v += (hash(i, 9, 4) - 0.5) * 4 + (44 - v) * 0.3;
    v = clamp(v, 39, 49);
    out.push(v);
  }
  out.push(72, 88, 94, 96, 97);
  return out;
})();
export const priceAt = (n: number) => {
  const k = Math.min(Math.floor(n), PRICES.length - 1);
  const f = n - k;
  return k + 1 < PRICES.length ? PRICES[k] + (PRICES[k + 1] - PRICES[k]) * f : PRICES[k];
};

export const CHART = { x0: 66, x1: 334, y0: 100, y1: 208 };
export const priceY = (v: number) => CHART.y1 - ((v - 20) / 80) * (CHART.y1 - CHART.y0);
export const chartPoint = (i: number): [number, number] => [
  CHART.x0 + (i * (CHART.x1 - CHART.x0)) / (PRICES.length - 1),
  priceY(priceAt(i)),
];

export const SKYLINE = [
  [14, 38, 196], [38, 60, 176], [60, 90, 204], [136, 162, 72], [162, 186, 168],
  [186, 206, 198], [206, 230, 150], [230, 252, 206], [252, 274, 186], [274, 300, 214],
];
export const ROOF: [number, number][] = [
  [14, 250], [14, 196], [38, 196], [38, 176], [60, 176], [60, 204], [90, 204], [90, 98], [99, 86], [125, 86],
  [134, 98], [136, 98], [136, 72], [162, 72], [162, 168], [186, 168], [186, 198], [206, 198], [206, 150],
  [230, 150], [230, 206], [252, 206], [252, 186], [274, 186], [274, 214], [300, 214], [300, 250],
];

export const resample = (pts: [number, number][], n: number): [number, number][] => {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const out: [number, number][] = [];
  let k = 0;
  for (let i = 0; i < n; i++) {
    const d = (acc[acc.length - 1] * i) / (n - 1);
    while (k < pts.length - 2 && acc[k + 1] < d) k++;
    const f = (d - acc[k]) / (acc[k + 1] - acc[k] || 1);
    out.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]);
  }
  return out;
};
export const lerpPts = (a: [number, number][], b: [number, number][], p: number) =>
  a.map(([x, y], i) => [x + (b[i][0] - x) * p, y + (b[i][1] - y) * p] as [number, number]);
export const toPath = (pts: [number, number][]) => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");

export const ORBIT = { cx: 200, cy: 172, rx: 158, ry: 58, rot: -8 };
export const orbitPoint = (th: number): [number, number] => {
  const r = (ORBIT.rot * Math.PI) / 180;
  const dx = ORBIT.rx * Math.cos(th);
  const dy = ORBIT.ry * Math.sin(th);
  return [ORBIT.cx + dx * Math.cos(r) - dy * Math.sin(r), ORBIT.cy + dx * Math.sin(r) + dy * Math.cos(r)];
};

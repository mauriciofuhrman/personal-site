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

export const PRICES = (() => {
  const out: number[] = [];
  let v = 48;
  for (let i = 0; i < 34; i++) {
    v += (hash(i, 9, 4) - 0.38) * 4;
    v = clamp(v, 35, 78);
    out.push(v);
  }
  return out;
})();

export const CHART = { x0: 66, x1: 334, y0: 104, y1: 206 };
export const chartPoint = (i: number): [number, number] => [
  CHART.x0 + (i * (CHART.x1 - CHART.x0)) / (PRICES.length - 1),
  CHART.y1 - ((PRICES[i] - 30) / 50) * (CHART.y1 - CHART.y0),
];

export const ORBIT = { cx: 200, cy: 172, rx: 158, ry: 58, rot: -8 };
export const orbitPoint = (th: number): [number, number] => {
  const r = (ORBIT.rot * Math.PI) / 180;
  const dx = ORBIT.rx * Math.cos(th);
  const dy = ORBIT.ry * Math.sin(th);
  return [ORBIT.cx + dx * Math.cos(r) - dy * Math.sin(r), ORBIT.cy + dx * Math.sin(r) + dy * Math.cos(r)];
};

export type Pose = {
  x: number;
  y: number;
  lean: number;
  tl: number;
  sl: number;
  tr: number;
  sr: number;
  ul: number;
  al: number;
  ur: number;
  ar: number;
  head?: number;
};
type P2 = [number, number];

const R = Math.PI / 180;
const dir = (a: number): P2 => [Math.sin(a * R), Math.cos(a * R)];
const f = (q: P2) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;

export const mix = (a: Pose, b: Pose, p: number): Pose => {
  const o = { ...a };
  for (const k in b) (o as any)[k] = ((a as any)[k] ?? 0) + ((b as any)[k] - ((a as any)[k] ?? 0)) * p;
  return o;
};

export const keys = (t: number, list: [number, Pose][], ease: (v: number) => number) => {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++)
    if (t < list[i][0]) return mix(list[i - 1][1], list[i][1], ease((t - list[i - 1][0]) / (list[i][0] - list[i - 1][0])));
  return list[list.length - 1][1];
};

export const stride = (phase: number, x: number, y: number, lean = 0): Pose => {
  const d = lean < 0 ? -1 : 1;
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const tl = d * 26 * s;
  const tr = -d * 26 * s;
  return {
    x,
    y: y - 1.5 * Math.abs(c),
    lean,
    tl,
    sl: tl - d * (8 + 52 * Math.max(0, c)),
    tr,
    sr: tr - d * (8 + 52 * Math.max(0, -c)),
    ul: -10 - d * 22 * s,
    al: -10 - d * 22 * s + d * 62,
    ur: 10 + d * 22 * s,
    ar: 10 + d * 22 * s + d * 62,
  };
};

export const geo = (p: Pose, k: number, back = true) => {
  const u: P2 = [Math.sin(p.lean * R), -Math.cos(p.lean * R)];
  const r: P2 = [Math.cos(p.lean * R), Math.sin(p.lean * R)];
  const T = (a: number, b: number): P2 => [p.x + k * (a * r[0] + b * u[0]), p.y + k * (a * r[1] + b * u[1])];
  const add = (q: P2, a: number, len: number): P2 => {
    const d = dir(a);
    return [q[0] + d[0] * len * k, q[1] + d[1] * len * k];
  };
  const off = (q: P2, a: number, along: number, side: number): P2 => {
    const d = dir(a);
    return [q[0] + k * (d[0] * along + d[1] * side), q[1] + k * (d[1] * along - d[0] * side)];
  };
  const lerp = (a: P2, b: P2, v: number): P2 => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];

  const hipL = T(-7.5, 0);
  const hipR = T(7.5, 0);
  const kneeL = add(hipL, p.tl, 15);
  const kneeR = add(hipR, p.tr, 15);
  const ankL = add(kneeL, p.sl, 14);
  const ankR = add(kneeR, p.sr, 14);
  const toeL = add(ankL, p.sl - 80, 5.5);
  const toeR = add(ankR, p.sr + 80, 5.5);
  const sL = T(-14.5, 30);
  const sR = T(14.5, 30);
  const cuffL = add(sL, p.ul, 6);
  const cuffR = add(sR, p.ur, 6);
  const elL = add(sL, p.ul, 12.5);
  const elR = add(sR, p.ur, 12.5);
  const hL = add(elL, p.al, 11.5);
  const hR = add(elR, p.ar, 11.5);
  const hd = (p.lean + (p.head ?? 0)) * R;
  const neck = T(0, 31.5);
  const H: P2 = [neck[0] + Math.sin(hd) * 10.5 * k, neck[1] - Math.cos(hd) * 10.5 * k];
  const h = (a: number, b: number): P2 => [H[0] + a * k, H[1] + b * k];

  return {
    d: {
      legL: `M${f(hipL)}L${f(kneeL)}L${f(ankL)}`,
      legR: `M${f(hipR)}L${f(kneeR)}L${f(ankR)}`,
      sockL: `M${f(lerp(kneeL, ankL, 0.35))}L${f(ankL)}`,
      sockR: `M${f(lerp(kneeR, ankR, 0.35))}L${f(ankR)}`,
      bootL: `M${f(lerp(ankL, kneeL, 0.08))}L${f(ankL)}L${f(toeL)}`,
      bootR: `M${f(lerp(ankR, kneeR, 0.08))}L${f(ankR)}L${f(toeR)}`,
      shorts: `M${f(T(-13, 3))}L${f(off(hipL, p.tl, 8, -4.6))}L${f(off(hipL, p.tl, 8, 3))}L${f(T(0, -4))}L${f(off(hipR, p.tr, 8, -3))}L${f(off(hipR, p.tr, 8, 4.6))}L${f(T(13, 3))}Z`,
      shirt:
        `M${f(T(-5, 31.5))}Q${f(T(0, back ? 30.5 : 27))} ${f(T(5, 31.5))}L${f(T(14.5, 30.5))}` +
        `L${f(off(sR, p.ur, 6, 3.4))}L${f(off(sR, p.ur, 6, -3.4))}L${f(T(12.5, 21))}L${f(T(13.5, 0.5))}` +
        `Q${f(T(0, -1.5))} ${f(T(-13.5, 0.5))}L${f(T(-12.5, 21))}L${f(off(sL, p.ul, 6, 3.4))}L${f(off(sL, p.ul, 6, -3.4))}L${f(T(-14.5, 30.5))}Z`,
      armL: `M${f(cuffL)}L${f(elL)}L${f(hL)}`,
      armR: `M${f(cuffR)}L${f(elR)}L${f(hR)}`,
      band: `M${f(off(sL, p.ul, 7.5, -2.6))}L${f(off(sL, p.ul, 7.5, 2.6))}`,
      hair: back
        ? `M${f(h(-7.2, -0.5))}Q${f(h(-8, -9.5))} ${f(h(0, -9))}Q${f(h(8, -9.5))} ${f(h(7.2, -0.5))}` +
          `M${f(h(-5, 4))}Q${f(h(-2.5, 7))} ${f(h(0, 6.6))}Q${f(h(2.5, 7))} ${f(h(5, 4))}M${f(h(-3.5, -6.5))}Q${f(h(-1, -4))} ${f(h(1.5, -6.8))}`
        : `M${f(h(-7, -2.5))}Q${f(h(-6, -9.5))} ${f(h(0, -8.8))}Q${f(h(6, -9.5))} ${f(h(7, -2.5))}`,
    },
    head: H,
    hands: [hL, hR] as P2[],
    txt: `translate(${f(T(0, 0)).replace(" ", " ")}) rotate(${p.lean.toFixed(1)}) scale(${k})`,
  };
};

const pose = (o: Partial<Pose> & { x: number; y: number }): Pose => ({
  lean: 0, tl: -3, sl: -1, tr: 3, sr: 1, ul: -14, al: -8, ur: 14, ar: 8, ...o,
});

export const MESSI_K = 1.05;
export const BALL: P2 = [126, 318];
export const RUN_FROM: P2 = [178, 292];
export const PLANT: P2 = [140, 288];

export const READY = pose({ x: RUN_FROM[0], y: RUN_FROM[1], ul: -48, al: 40, ur: 48, ar: -40 });
export const KICK: [number, Pose][] = [
  [23.55, stride(3 * Math.PI, PLANT[0], PLANT[1], -4)],
  [23.63, pose({ x: PLANT[0], y: PLANT[1], lean: -10, tl: 16, sl: -150, tr: -6, sr: -2, ul: -35, al: -20, ur: 80, ar: 92 })],
  [23.7, pose({ x: PLANT[0], y: PLANT[1], lean: -14, tl: -14, sl: -16, tr: -4, sr: 0, ul: -30, al: -24, ur: 95, ar: 106 })],
  [23.86, pose({ x: PLANT[0] + 2, y: PLANT[1] - 3, lean: -16, tl: 34, sl: 58, tr: -2, sr: 2, ul: -26, al: -14, ur: 102, ar: 116 })],
  [24.15, pose({ x: PLANT[0] + 4, y: PLANT[1], lean: -4, tl: -5, sl: -3, tr: 5, sr: 3, ul: -18, al: -10, ur: 18, ar: 10 })],
  [24.75, pose({ x: PLANT[0] + 4, y: PLANT[1], lean: 2, tl: -4, sl: -2, tr: 4, sr: 2, ul: -16, al: -8, ur: 16, ar: 8 })],
];
export const SPREAD = { ul: -100, al: -112, ur: 100, ar: 112 };

export const KEEPER_K = 0.55;
const KEEPER_R: [number, Pose][] = [
  [23.7, pose({ x: 318, y: 222, tl: -14, sl: 8, tr: 14, sr: -8, ul: -42, al: -22, ur: 42, ar: 22 })],
  [24.05, pose({ x: 324, y: 221, tl: -16, sl: 10, tr: 12, sr: -10, ul: -46, al: -26, ur: 46, ar: 26 })],
  [24.55, pose({ x: 340, y: 207, lean: 66, head: -6, tl: -72, sl: -60, tr: -58, sr: -50, ul: 108, al: 112, ur: 120, ar: 116 })],
  [24.95, pose({ x: 346, y: 230, lean: 88, head: -4, tl: -92, sl: -84, tr: -80, sr: -76, ul: 96, al: 100, ur: 104, ar: 102 })],
];
const flip = (p: Pose, cx: number): Pose => ({
  x: 2 * cx - p.x, y: p.y, lean: -p.lean, head: -(p.head ?? 0),
  tl: -p.tr, sl: -p.sr, tr: -p.tl, sr: -p.sl, ul: -p.ur, al: -p.ar, ur: -p.ul, ar: -p.al,
});
export const KEEPER: [number, Pose][] = KEEPER_R.map(([t, p]) => [t, flip(p, 312)]);

export const WALL_K = 0.6;
export const WALL = [236, 254, 272, 290];
export const wallPose = (x: number, jump: number): Pose =>
  pose({
    x,
    y: 266 - 29 * WALL_K - 13 * jump,
    tl: -4 - 12 * jump,
    sl: -3 + 26 * jump,
    tr: 4 + 12 * jump,
    sr: 3 - 26 * jump,
    ul: 22 - 10 * jump,
    al: 62,
    ur: -22 + 10 * jump,
    ar: -62,
  });

export const MATES = [
  { name: "mate1", k: 0.95, from: [-40, 287] as P2, to: [300, 290] as P2 },
  { name: "mate2", k: 0.85, from: [-22, 276] as P2, to: [274, 281] as P2 },
];
export const HUG = { ul: 62, al: 92, ur: 98, ar: 92 };
export const CHEER = { ul: -150, al: -168, ur: 150, ar: 168 };

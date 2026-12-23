import type { ArmPose, SceneGeo, Vec } from './geometry';

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** нормированное положение v на отрезке [a, b], обрезанное до 0..1 */
export const progress = (v: number, [a, b]: Vec) => clamp01((v - a) / (b - a));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeOutBack = (t: number) => {
  const c1 = 1.6;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const lerpVec = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const lerpPose = (a: ArmPose, b: ArmPose, t: number): ArmPose => ({
  elbow: lerpVec(a.elbow, b.elbow, t),
  tip: lerpVec(a.tip, b.tip, t),
  rot: lerp(a.rot, b.rot, t),
});

/** Детерминированный ГПСЧ — сцена одинакова при каждой загрузке. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cubic = (p0: Vec, p1: Vec, p2: Vec, p3: Vec, t: number): Vec => {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
};

export const pilePath = ({ pile: p }: SceneGeo) =>
  `M${p.p0} C${p.c1} ${p.c2} ${p.peak} C${p.c3} ${p.c4} ${p.p1} Z`.replace(/,/g, ' ');

export interface Grain {
  x: number;
  y: number;
  size: number;
  rot: number;
  opacity: number;
}

/** Крупинки внутри кучи соли (статичные). */
export function makePileGrains(geo: SceneGeo, seed = 7): Grain[] {
  const p = geo.pile;
  // профиль верхней кромки кучи: таблица (x -> y)
  const profile: Vec[] = [];
  for (let i = 0; i <= 40; i++) profile.push(cubic(p.p0, p.c1, p.c2, p.peak, i / 40));
  for (let i = 1; i <= 40; i++) profile.push(cubic(p.peak, p.c3, p.c4, p.p1, i / 40));
  const topAt = (x: number) => {
    for (let i = 1; i < profile.length; i++) {
      const [x0, y0] = profile[i - 1];
      const [x1, y1] = profile[i];
      if (x >= x0 && x <= x1) return lerp(y0, y1, (x - x0) / (x1 - x0 || 1));
    }
    return p.p0[1];
  };
  const rnd = mulberry32(seed);
  const ground = p.p0[1];
  const out: Grain[] = [];
  const scale = geo.W / 1440 < 0.5 ? 0.7 : 1;
  let guard = 0;
  while (out.length < geo.pileGrains && guard++ < 5000) {
    const x = lerp(p.p0[0] + 30, p.p1[0] - 30, rnd());
    const y = lerp(p.peak[1] + 14, ground - 6, rnd());
    if (y < topAt(x) + 10) continue;
    out.push({
      x,
      y,
      size: lerp(2.2, 5, rnd()) * scale,
      rot: rnd() * 90,
      opacity: lerp(0.37, 0.88, rnd()),
    });
  }
  return out;
}

export interface StreamGrain {
  /** -1..1 — смещение от оси потока */
  xo: number;
  phase: number;
  speed: number;
  size: number;
  rot: number;
  spin: number;
  opacity: number;
  /** неровный фронт: насколько крупинка может «забежать» за фронт */
  lead: number;
  wobble: number;
}

export function makeStreamGrains(geo: SceneGeo, seed = 42): StreamGrain[] {
  const rnd = mulberry32(seed);
  const [s0, s1] = geo.stream.size;
  return Array.from({ length: geo.stream.count }, () => {
    // распределение ближе к оси — поток плотнее в центре
    const g = (rnd() + rnd() + rnd()) / 3;
    return {
      xo: (g - 0.5) * 2,
      phase: rnd(),
      speed: lerp(0.82, 1.18, rnd()),
      size: lerp(s0, s1, rnd()),
      rot: rnd() * 90,
      spin: lerp(-160, 160, rnd()),
      opacity: lerp(0.3, 0.95, rnd()),
      lead: rnd() * 46,
      wobble: rnd() * Math.PI * 2,
    };
  });
}

/** Ширина потока в зависимости от доли пути k: быстро расширяется, у баночки сужается. */
export const streamSpread = (k: number) => {
  const base = 0.16 + 0.84 * smoothstep(0, 0.42, k);
  const funnel = k > 0.86 ? lerp(1, 0.5, (k - 0.86) / 0.14) : 1;
  return base * funnel;
};

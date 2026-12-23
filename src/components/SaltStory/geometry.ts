// Геометрия сцены «Как рождается соль».
// Все координаты — в единицах макета (десктоп 1440, мобильная 390),
// SVG масштабируется по ширине, поэтому числа совпадают с дизайном 1:1.

export type Vec = readonly [number, number];

/** Поза стрелы экскаватора (локальные координаты экскаватора). */
export interface ArmPose {
  elbow: Vec;
  tip: Vec;
  /** поворот ковша, градусы */
  rot: number;
}

/** Плечо стрелы крепится к корпусу здесь. */
export const ARM_PIVOT: Vec = [70, 118];

// Позы из раскадровки (кадры 1–3)
export const POSE_DIG: ArmPose = { elbow: [10, 52], tip: [-38, 118], rot: 20 };
export const POSE_CARRY: ArmPose = { elbow: [30, 30], tip: [-10, 70], rot: -10 };
export const POSE_DUMP: ArmPose = { elbow: [40, 18], tip: [-2, 20], rot: -120 };

/** Крышка баночки: открыта (сбоку, наклонена) → закрыта. */
export const LID_OPEN = { x: 132, y: -40, r: 24 };
export const LID_AJAR = { x: 0, y: -34, r: -6 };

/** Уровень соли в баночке (локальная Y верхней кромки). */
export const FILL_EMPTY = 252;
export const FILL_FULL = 116;

export interface StoryLineGeo {
  side: 'l' | 'r';
  /** верх текстового блока */
  top: number;
  /** для левой стороны — правая граница текста, для правой — левая */
  left: number;
  width: number;
  rule?: { left: number; width: number };
}

export interface SceneGeo {
  W: number;
  H: number;
  eyebrowTop: number;
  /** контрольные точки кучи соли: M p0 C c1 c2 peak C c3 c4 p1 */
  pile: { p0: Vec; c1: Vec; c2: Vec; peak: Vec; c3: Vec; c4: Vec; p1: Vec };
  ground: { x0: number; x1: number };
  pileGrains: number;
  pileShift: number;
  excavator: { y: number; scale: number; xStart: number; xEnd: number };
  stream: {
    x: number;
    from: number;
    to: number;
    maxSpread: number;
    count: number;
    size: Vec;
    /** доля пути за секунду */
    rate: number;
  };
  jar: { x: number; y: number; scale: number };
  marks: string;
  lines: StoryLineGeo[];
  lineFont: number;
  lineLabelFont: number;
  /** Тайминг сцены в «единицах скролла» (положение фронта соли в координатах макета) */
  t: {
    scoop: Vec;
    drive: Vec;
    dump: Vec;
    stop: number;
    tailSpeed: number;
    back: Vec;
    lid: Vec;
    word: number;
  };
}

export const DESKTOP: SceneGeo = {
  W: 1440,
  H: 1640,
  eyebrowTop: 56,
  pile: {
    p0: [170, 340],
    c1: [245.6, 254.5],
    c2: [304.4, 165.2],
    peak: [380, 159.5],
    c3: [447.2, 153.8],
    c4: [514.4, 245],
    p1: [590, 340],
  },
  ground: { x0: 130, x1: 630 },
  pileGrains: 70,
  pileShift: 90,
  excavator: { y: 140, scale: 1.15, xStart: 654, xEnd: 722 },
  stream: { x: 720, from: 185, to: 1182, maxSpread: 56, count: 180, size: [2.4, 7], rate: 0.42 },
  jar: { x: 720, y: 1150, scale: 1.05 },
  marks: 'M640 1060 q-14 -20 4 -40 M800 1060 q14 -20 -4 -40',
  lines: [
    { side: 'l', top: 420, left: 210, width: 330, rule: { left: 120, width: 420 } },
    { side: 'r', top: 560, left: 900, width: 330, rule: { left: 900, width: 420 } },
    { side: 'l', top: 700, left: 210, width: 330, rule: { left: 120, width: 420 } },
    { side: 'r', top: 840, left: 900, width: 330, rule: { left: 900, width: 420 } },
    { side: 'l', top: 980, left: 210, width: 330, rule: { left: 120, width: 420 } },
    { side: 'r', top: 1080, left: 900, width: 330, rule: { left: 900, width: 420 } },
  ],
  lineFont: 14,
  lineLabelFont: 12,
  t: {
    scoop: [-380, -210],
    drive: [-210, 40],
    dump: [40, 175],
    stop: 950,
    tailSpeed: 2.5,
    back: [960, 1060],
    lid: [1350, 1460],
    word: 1430,
  },
};

export const MOBILE: SceneGeo = {
  W: 390,
  H: 1130,
  eyebrowTop: 40,
  pile: {
    p0: [-40, 260],
    c1: [1.4, 206],
    c2: [33.6, 149.6],
    peak: [75, 146],
    c3: [111.8, 142.4],
    c4: [148.6, 200],
    p1: [190, 260],
  },
  ground: { x0: -80, x1: 230 },
  pileGrains: 38,
  pileShift: 34,
  excavator: { y: 110, scale: 0.68, xStart: 184, xEnd: 196 },
  stream: { x: 195, from: 132, to: 960, maxSpread: 22, count: 150, size: [1.6, 4.6], rate: 0.48 },
  jar: { x: 195, y: 940, scale: 0.72 },
  marks: 'M140 878 q-10 -14 3 -28 M250 878 q10 -14 -3 -28',
  lines: [
    { side: 'l', top: 300, left: 16, width: 150 },
    { side: 'r', top: 420, left: 226, width: 150 },
    { side: 'l', top: 540, left: 16, width: 150 },
    { side: 'r', top: 660, left: 226, width: 150 },
    { side: 'l', top: 780, left: 16, width: 150 },
    { side: 'r', top: 870, left: 226, width: 150 },
  ],
  lineFont: 12,
  lineLabelFont: 10,
  t: {
    scoop: [-330, -180],
    drive: [-180, 30],
    dump: [30, 125],
    stop: 720,
    tailSpeed: 2.5,
    back: [730, 810],
    lid: [1050, 1130],
    word: 1110,
  },
};

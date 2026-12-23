import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { storyLines } from '../../data/mock';
import { useMediaQuery, usePrefersReducedMotion } from '../../hooks/useMediaQuery';
import { Eyebrow } from '../ui/Eyebrow';
import {
  ARM_PIVOT,
  DESKTOP,
  FILL_EMPTY,
  FILL_FULL,
  LID_AJAR,
  LID_OPEN,
  MOBILE,
  POSE_CARRY,
  POSE_DIG,
  POSE_DUMP,
  type ArmPose,
  type SceneGeo,
} from './geometry';
import {
  clamp01,
  easeInOut,
  easeOut,
  easeOutBack,
  lerp,
  lerpPose,
  makePileGrains,
  makeStreamGrains,
  pilePath,
  progress,
  smoothstep,
  streamSpread,
} from './math';
import s from './SaltStory.module.scss';

const INK = '#1E2830';
const PAPER = '#F0EEE9';
const BRAND = 'Соль Русского Севера';
/** Фронт соли «привязан» к этой доле высоты окна. */
const FRONT = 0.62;
const WHEELS = [36, 68, 100, 132, 160];

/** Всё, что меняется в кадре. Считается из положения скролла (u) и времени (t). */
interface SceneState {
  pose: ArmPose;
  exX: number;
  bob: number;
  wheelAngle: number;
  pileX: number;
  heap: number;
  head: number;
  tail: number;
  fill: number;
  slosh: number;
  lid: { x: number; y: number; r: number };
  marks: number;
  word: boolean;
  time: number;
}

function computeState(g: SceneGeo, u: number, time: number): SceneState {
  const { t } = g;
  const scoop = easeInOut(progress(u, t.scoop));
  const drive = progress(u, t.drive);
  const driveE = easeInOut(drive);
  const dump = easeInOut(progress(u, t.dump));
  const back = easeInOut(progress(u, t.back));

  let pose = lerpPose(POSE_DIG, POSE_CARRY, scoop);
  if (dump > 0) pose = lerpPose(POSE_CARRY, POSE_DUMP, dump);
  if (back > 0) pose = lerpPose(POSE_DUMP, POSE_CARRY, back);

  // соль в ковше: набирается во время зачерпывания, высыпается при опрокидывании
  let heap = smoothstep(0.35, 0.8, scoop);
  if (dump > 0) heap = 1 - smoothstep(0.45, 0.9, dump);

  const exX = lerp(g.excavator.xStart, g.excavator.xEnd, driveE);
  const moving = drive > 0 && drive < 1;
  const bob = moving ? Math.sin(drive * Math.PI * 14) * 1.1 : 0;

  const { from, to } = g.stream;
  const head = Math.min(Math.max(u, from), to);
  const tail = Math.min(Math.max(from + (u - t.stop) * t.tailSpeed, from), to);
  const tailReach = t.stop + (to - from) / t.tailSpeed;
  const fill = clamp01((u - to) / (tailReach - to));

  const lidP = progress(u, t.lid);
  const lidE = easeOutBack(lidP);
  // пока соль сыплется, крышка «ждёт» сбоку и чуть покачивается
  const sway = lidP === 0 ? Math.sin(time * 1.6) * 3 : 0;
  const lid = {
    x: lerp(LID_OPEN.x, 0, lidE),
    y: lerp(LID_OPEN.y, 0, lidE) + sway * 0.6,
    r: lerp(LID_OPEN.r, 0, lidE) + sway,
  };

  return {
    pose,
    exX,
    bob,
    wheelAngle: (exX - g.excavator.xStart) * 9,
    pileX: g.pileShift * (1 - driveE),
    heap,
    head,
    tail,
    fill,
    slosh: fill > 0 && fill < 1 ? 1 : fill >= 1 ? 0.15 : 0.4,
    lid,
    marks: smoothstep(0, 0.3, fill) * (1 - smoothstep(0.6, 1, lidP) * 0.4),
    word: u >= t.word,
    time,
  };
}

/** Статичная композиция как в макете — для prefers-reduced-motion. */
function staticState(g: SceneGeo): SceneState {
  return {
    pose: POSE_DUMP,
    exX: g.excavator.xEnd,
    bob: 0,
    wheelAngle: 0,
    pileX: 0,
    heap: 0,
    head: g.stream.to,
    tail: g.stream.from,
    fill: 0.92,
    slosh: 0,
    lid: LID_AJAR,
    marks: 1,
    word: true,
    time: 0,
  };
}

interface Refs {
  pile: SVGGElement | null;
  excavator: SVGGElement | null;
  boom: SVGLineElement[];
  stick: SVGLineElement[];
  elbow: SVGCircleElement | null;
  bucket: SVGGElement | null;
  heap: SVGPathElement | null;
  spokes: SVGLineElement[];
  grains: SVGRectElement[];
  fill: SVGPathElement | null;
  wave: SVGPathElement | null;
  lid: SVGGElement | null;
  marks: SVGPathElement | null;
  lines: HTMLDivElement[];
  word: HTMLParagraphElement | null;
}

export function SaltStory() {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const reduced = usePrefersReducedMotion();
  const g = isMobile ? MOBILE : DESKTOP;

  const pileGrains = useMemo(() => makePileGrains(g), [g]);
  const grains = useMemo(() => makeStreamGrains(g), [g]);

  const stageRef = useRef<HTMLDivElement>(null);
  const refs = useRef<Refs>({
    pile: null,
    excavator: null,
    boom: [],
    stick: [],
    elbow: null,
    bucket: null,
    heap: null,
    spokes: [],
    grains: [],
    fill: null,
    wave: null,
    lid: null,
    marks: null,
    lines: [],
    word: null,
  });

  useEffect(() => {
    const r = refs.current;
    const stage = stageRef.current;
    if (!stage) return;

    const { x: sx, from, to, maxSpread, rate } = g.stream;
    const L = to - from;

    const apply = (st: SceneState) => {
      // — куча соли (уезжает влево, как «панорама» камеры)
      r.pile?.setAttribute('transform', `translate(${st.pileX.toFixed(2)} 0)`);

      // — экскаватор
      r.excavator?.setAttribute(
        'transform',
        `translate(${st.exX.toFixed(2)} ${(g.excavator.y + st.bob).toFixed(2)}) scale(${g.excavator.scale})`,
      );
      const [ex, ey] = st.pose.elbow;
      const [tx, ty] = st.pose.tip;
      for (const l of r.boom) {
        l.setAttribute('x2', ex.toFixed(2));
        l.setAttribute('y2', ey.toFixed(2));
      }
      for (const l of r.stick) {
        l.setAttribute('x1', ex.toFixed(2));
        l.setAttribute('y1', ey.toFixed(2));
        l.setAttribute('x2', tx.toFixed(2));
        l.setAttribute('y2', ty.toFixed(2));
      }
      r.elbow?.setAttribute('cx', ex.toFixed(2));
      r.elbow?.setAttribute('cy', ey.toFixed(2));
      r.bucket?.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${st.pose.rot.toFixed(2)})`);
      r.heap?.setAttribute('opacity', (st.heap * 0.85).toFixed(3));
      r.spokes.forEach((sp, i) => sp.setAttribute('transform', `rotate(${st.wheelAngle.toFixed(1)} ${WHEELS[i]} 166)`));

      // — поток соли
      const active = st.head > from + 0.5 && st.tail < to - 0.5;
      for (let i = 0; i < r.grains.length; i++) {
        const el = r.grains[i];
        const gr = grains[i];
        if (!active) {
          el.setAttribute('visibility', 'hidden');
          continue;
        }
        const k = (gr.phase + st.time * rate * gr.speed) % 1;
        const y = from + L * Math.pow(k, 1.3);
        if (y > st.head + gr.lead - 40 || y < st.tail) {
          el.setAttribute('visibility', 'hidden');
          continue;
        }
        const x = sx + gr.xo * maxSpread * streamSpread(k) + Math.sin(st.time * 3 + gr.wobble) * 1.4;
        el.setAttribute('visibility', 'visible');
        el.setAttribute(
          'transform',
          `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(gr.rot + st.time * gr.spin).toFixed(0)})`,
        );
      }

      // — баночка: уровень соли и «плеск» поверхности
      const level = lerp(FILL_EMPTY, FILL_FULL, easeOut(st.fill));
      const a = Math.sin(st.time * 4.2) * 5 * st.slosh;
      const b = Math.cos(st.time * 3.1) * 4 * st.slosh;
      r.fill?.setAttribute('d', `M-66 ${level.toFixed(2)} H66 V248 Q66 258 56 258 H-56 Q-66 258 -66 248 Z`);
      r.wave?.setAttribute(
        'd',
        `M-66 ${level.toFixed(2)} c20 ${(-8 + a).toFixed(2)} 40 ${(6 - a).toFixed(2)} 66 -2 s40 ${(-6 + b).toFixed(2)} 66 2`,
      );
      r.wave?.setAttribute('opacity', st.fill > 0.01 || st.slosh === 0 ? '0.5' : '0');
      r.lid?.setAttribute(
        'transform',
        `translate(${st.lid.x.toFixed(2)} ${st.lid.y.toFixed(2)}) rotate(${st.lid.r.toFixed(2)})`,
      );
      r.marks?.setAttribute('opacity', (st.marks * 0.6).toFixed(3));

      // — строки истории проявляются, когда фронт соли до них доходит
      g.lines.forEach((ln, i) => {
        const el = r.lines[i];
        if (el) el.classList.toggle(s.on, st.head >= ln.top + 8);
      });
      r.word?.classList.toggle(s.wordOn, st.word);
    };

    if (reduced) {
      apply(staticState(g));
      return;
    }

    const measureU = () => {
      const rect = stage.getBoundingClientRect();
      const scale = rect.width / g.W;
      return (window.innerHeight * FRONT - rect.top) / scale;
    };

    let raf = 0;
    let running = false;
    let visible = false;
    const tick = (now: number) => {
      apply(computeState(g, measureU(), now / 1000));
      if (visible) raf = requestAnimationFrame(tick);
      else running = false;
    };

    apply(computeState(g, measureU(), performance.now() / 1000));

    // крутим кадры только пока сцена рядом с экраном
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !running) {
          running = true;
          raf = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(stage);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [g, grains, reduced]);

  const r = refs.current;
  // при смене варианта (десктоп/мобайл) количество крупинок меняется
  if (r.grains.length > grains.length) r.grains.length = grains.length;

  const stageStyle = {
    '--w': g.W,
    '--lf': g.lineFont,
    '--llf': g.lineLabelFont,
    aspectRatio: `${g.W} / ${g.H}`,
  } as CSSProperties;

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const init = computeState(g, -10000, 0);

  return (
    <section className={s.story} aria-labelledby="story-title">
      <div ref={stageRef} className={[s.stage, isMobile ? s.mobile : s.desktop].join(' ')} style={stageStyle}>
        <Eyebrow className={s.eyebrow} style={{ top: pct(g.eyebrowTop, g.H) }}>
          <span id="story-title">Как рождается соль</span>
        </Eyebrow>

        <svg className={s.svg} viewBox={`0 0 ${g.W} ${g.H}`} aria-hidden>
          {/* куча соли */}
          <g ref={(el) => void (r.pile = el)} transform={`translate(${init.pileX} 0)`}>
            <path d={pilePath(g)} fill={PAPER} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
            {pileGrains.map((p, i) => (
              <rect
                key={i}
                x={p.x}
                y={p.y}
                width={p.size}
                height={p.size}
                transform={`rotate(${p.rot.toFixed(0)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
                fill={INK}
                opacity={p.opacity}
              />
            ))}
          </g>
          <path
            d={`M${g.ground.x0} ${g.pile.p0[1]} H${g.ground.x1}`}
            stroke={INK}
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          {/* экскаватор */}
          <g ref={(el) => void (r.excavator = el)}>
            <rect x={18} y={150} width={160} height={32} rx={16} fill={PAPER} stroke={INK} strokeWidth={2.4} />
            {WHEELS.map((cx, wi) => (
              <g key={cx}>
                <circle cx={cx} cy={166} r={8} fill={PAPER} stroke={INK} strokeWidth={2.4} />
                <line
                  ref={(el) => void (el && (r.spokes[wi] = el))}
                  x1={cx}
                  y1={166}
                  x2={cx}
                  y2={160.5}
                  stroke={INK}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  opacity={0.55}
                />
              </g>
            ))}
            <rect x={40} y={104} width={128} height={46} rx={6} fill={PAPER} stroke={INK} strokeWidth={2.4} />
            <path
              d="M108 104 V58 H152 Q160 58 162 66 L168 104 Z"
              fill={PAPER}
              stroke={INK}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <path d="M118 66 H148 L154 96 H118 Z" fill="none" stroke={INK} strokeWidth={2} />
            <path d="M150 104 v-10 M60 118 h30" stroke={INK} strokeWidth={2} strokeLinecap="round" />
            {/* стрела: контур + светлая середина */}
            {[
              [INK, 14],
              [PAPER, 9],
            ].map(([c, w], bi) => (
              <line
                key={`b${w}`}
                ref={(el) => void (el && (r.boom[bi] = el))}
                x1={ARM_PIVOT[0]}
                y1={ARM_PIVOT[1]}
                x2={init.pose.elbow[0]}
                y2={init.pose.elbow[1]}
                stroke={c as string}
                strokeWidth={w as number}
                strokeLinecap="round"
              />
            ))}
            {[
              [INK, 12],
              [PAPER, 7],
            ].map(([c, w], si) => (
              <line
                key={`s${w}`}
                ref={(el) => void (el && (r.stick[si] = el))}
                x1={init.pose.elbow[0]}
                y1={init.pose.elbow[1]}
                x2={init.pose.tip[0]}
                y2={init.pose.tip[1]}
                stroke={c as string}
                strokeWidth={w as number}
                strokeLinecap="round"
              />
            ))}
            <circle cx={ARM_PIVOT[0]} cy={ARM_PIVOT[1]} r={5} fill={INK} />
            <circle ref={(el) => void (r.elbow = el)} cx={init.pose.elbow[0]} cy={init.pose.elbow[1]} r={4} fill={INK} />
            <g ref={(el) => void (r.bucket = el)}>
              <path
                d="M0 -6 L-30 2 L-26 28 L4 22 Z"
                fill={PAPER}
                stroke={INK}
                strokeWidth={2.4}
                strokeLinejoin="round"
              />
              <path
                d="M-26 28 l-4 7 M-18 26 l-4 7 M-10 24 l-4 7"
                stroke={INK}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <path ref={(el) => void (r.heap = el)} d="M-30 2 C-24 -12 -6 -14 0 -6" fill={INK} opacity={0} />
            </g>
          </g>

          {/* поток соли — рисуется до баночки, чтобы «уходить» в неё */}
          <g>
            {grains.map((gr, i) => (
              <rect
                key={i}
                ref={(el) => void (el && (r.grains[i] = el))}
                x={-gr.size / 2}
                y={-gr.size / 2}
                width={gr.size}
                height={gr.size}
                fill={INK}
                opacity={gr.opacity}
                visibility="hidden"
              />
            ))}
          </g>

          <path
            ref={(el) => void (r.marks = el)}
            d={g.marks}
            fill="none"
            stroke={INK}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeDasharray="3 5"
            opacity={0}
          />

          {/* баночка */}
          <g transform={`translate(${g.jar.x} ${g.jar.y}) scale(${g.jar.scale})`}>
            <path
              d="M-70 40 Q-70 30 -60 30 H60 Q70 30 70 40 V250 Q70 262 58 262 H-58 Q-70 262 -70 250 Z"
              fill={PAPER}
              stroke={INK}
              strokeWidth={2.4}
            />
            <path ref={(el) => void (r.fill = el)} d={`M-66 ${FILL_EMPTY} H66 V248 Q66 258 56 258 H-56 Q-66 258 -66 248 Z`} fill="#D9D6CE" />
            <path ref={(el) => void (r.wave = el)} d="" fill="none" stroke={INK} strokeWidth={1.5} opacity={0} />
            <rect x={-52} y={120} width={104} height={96} fill={PAPER} stroke={INK} strokeWidth={2} />
            {['СОЛЬ', 'РУССКОГО', 'СЕВЕРА'].map((w, i) => (
              <text
                key={w}
                x={0}
                y={152 + i * 20}
                textAnchor="middle"
                fontFamily="Oranienbaum, serif"
                fontSize={17}
                fill={INK}
              >
                {w}
              </text>
            ))}
            <path d="M-46 10 H46 V30 H-46 Z" fill={PAPER} stroke={INK} strokeWidth={2.4} />
            <g
              ref={(el) => void (r.lid = el)}
              transform={`translate(${LID_OPEN.x} ${LID_OPEN.y}) rotate(${LID_OPEN.r})`}
            >
              <path
                d="M-40 -24 H40 Q46 -24 46 -18 V10 H-46 V-18 Q-46 -24 -40 -24 Z"
                fill="#CDB89A"
                stroke={INK}
                strokeWidth={2.4}
              />
              <path
                d="M-30 -14 h8 M-10 -6 h6 M14 -16 h8 M24 0 h6 M-24 2 h6"
                stroke={INK}
                strokeWidth={1.6}
                strokeLinecap="round"
                opacity={0.6}
              />
            </g>
          </g>
        </svg>

        {g.lines.map((ln, i) => (
          <div key={i} ref={(el) => void (el && (r.lines[i] = el))} className={[s.line, s[ln.side]].join(' ')}>
            {ln.rule && (
              <span
                className={s.rule}
                style={{
                  left: pct(ln.rule.left, g.W),
                  top: pct(ln.top - 18, g.H),
                  width: pct(ln.rule.width, g.W),
                }}
              />
            )}
            <div
              className={s.text}
              style={{
                left: pct(ln.left, g.W),
                top: pct(ln.top, g.H),
                width: pct(ln.width, g.W),
              }}
            >
              <b>{storyLines[i].n}</b>
              {storyLines[i].text}
            </div>
          </div>
        ))}
      </div>

      <p ref={(el) => void (r.word = el)} className={s.word} aria-label={BRAND}>
        {BRAND.split(' ').map((w, wi, arr) => (
          <span key={wi} className={s.wordPart} aria-hidden>
            {[...w].map((ch, ci) => (
              <span
                key={ci}
                className={s.char}
                style={{ transitionDelay: `${(arr.slice(0, wi).join('').length + ci) * 28}ms` }}
              >
                {ch}
              </span>
            ))}
          </span>
        ))}
      </p>
    </section>
  );
}

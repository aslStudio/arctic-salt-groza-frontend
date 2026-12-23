import { useEffect, useState } from 'react';
import { about } from '../../data/mock';
import { useInView } from '../../hooks/useInView';
import { Reveal } from '../ui/Reveal';
import s from './About.module.scss';

function CountUp({ to, start }: { to: number; start: boolean }) {
  // годы считаем с близкого значения, иначе «0 → 2014» выглядит странно
  const from = to > 1000 ? to - 40 : 0;
  const [v, setV] = useState(from);
  useEffect(() => {
    if (!start) return;
    let raf = 0;
    const t0 = performance.now();
    const dur = 1400;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      setV(Math.round(from + (to - from) * e));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [start, to, from]);
  return <>{v}</>;
}

export function About() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <section className={s.about} id="about">
      <Reveal as="p" className={s.text}>
        {about.text}
      </Reveal>
      <div ref={ref} className={s.stats}>
        {about.stats.map((st) => (
          <div key={st.label}>
            <b>
              <CountUp to={st.value} start={inView} />
            </b>
            {st.label}
          </div>
        ))}
      </div>
      <Reveal>
        <a href="#about" className={s.link}>
          Наша история ➛
        </a>
      </Reveal>
    </section>
  );
}

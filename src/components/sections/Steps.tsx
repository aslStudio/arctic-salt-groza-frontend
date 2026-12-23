import { steps } from '../../data/mock';
import { Eyebrow } from '../ui/Eyebrow';
import { Reveal } from '../ui/Reveal';
import s from './Steps.module.scss';

export function Steps() {
  return (
    <section className={s.steps}>
      <Reveal>
        <Eyebrow align="left">От моря до стола</Eyebrow>
      </Reveal>
      <div className={s.grid}>
        {steps.map((st, i) => (
          <Reveal key={st.n} className={s.item} delay={i * 110}>
            <div className={s.im}>
              <img src={st.image} alt={st.title} loading="lazy" />
            </div>
            <div className={s.n}>{st.n}</div>
            <h3 className={s.title}>{st.title}</h3>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

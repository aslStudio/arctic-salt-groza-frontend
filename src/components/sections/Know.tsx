import { saltKinds } from '../../data/mock';
import { Eyebrow } from '../ui/Eyebrow';
import { Reveal } from '../ui/Reveal';
import s from './Know.module.scss';

export function Know() {
  return (
    <section className={s.know}>
      <Reveal>
        <Eyebrow>Узнайте свою соль</Eyebrow>
        <h2 className={s.h2}>Три вида — три задачи на кухне</h2>
      </Reveal>
      <div className={s.grid}>
        {saltKinds.map((k, i) => (
          <Reveal key={k.title} className={s.col} delay={i * 120}>
            <h3>{k.title}</h3>
            <p>{k.text}</p>
            <a href="#catalog" className={s.link}>
              {k.cta} ➛
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

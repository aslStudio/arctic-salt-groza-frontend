import { socials } from '../../data/mock';
import { Eyebrow } from '../ui/Eyebrow';
import { Reveal } from '../ui/Reveal';
import s from './Social.module.scss';

export function Social() {
  return (
    <section className={s.soc}>
      <Reveal>
        <Eyebrow align="left">Будьте на связи</Eyebrow>
      </Reveal>
      <div className={s.grid}>
        {socials.map((so, i) => (
          <Reveal key={so.name} delay={i * 100}>
            <a href={so.href} className={s.pill}>
              <span className={s.name}>{so.name}</span>
              <span className={s.handle}>{so.handle} ➛</span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

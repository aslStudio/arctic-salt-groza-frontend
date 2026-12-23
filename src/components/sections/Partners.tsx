import { partners } from '../../data/mock';
import { Eyebrow } from '../ui/Eyebrow';
import s from './Partners.module.scss';

export function Partners() {
  const track = [...partners, ...partners];
  return (
    <section className={s.ptn}>
      <Eyebrow className={s.eye}>Нам доверяют</Eyebrow>
      <div className={s.viewport}>
        <div className={s.track}>
          {track.map((src, i) => (
            <div key={i} className={s.tile} aria-hidden={i >= partners.length}>
              <img src={src} alt="" loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

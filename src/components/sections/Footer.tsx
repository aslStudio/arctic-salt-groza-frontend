import logo from '../../assets/logo.png';
import { footer, socials } from '../../data/mock';
import s from './Footer.module.scss';

export function Footer() {
  return (
    <footer className={s.ft}>
      <div className={s.brand}>
        <img src={logo} alt="Соль Русского Севера" />
        <span className={s.legal}>
          {footer.legal.map((l) => (
            <a key={l} href="#">
              {l}
            </a>
          ))}
        </span>
      </div>
      {footer.columns.map((c) => (
        <div key={c.title} className={s.col}>
          <h4>{c.title}</h4>
          {c.items.map((it) => (
            <a key={it} href="#">
              {it}
            </a>
          ))}
        </div>
      ))}
      <div className={s.mobileContacts}>
        +7 (499) 994-99-83 · info@arcticsalt.ru
      </div>
      <div className={s.cp}>
        <span>{footer.copyright}</span>
        <span className={s.cpSoc}>{socials.map((so) => so.name).join(' · ')}</span>
      </div>
    </footer>
  );
}

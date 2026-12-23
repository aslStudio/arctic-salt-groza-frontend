import { useEffect, useState } from 'react';
import logo from '../../assets/logo.png';
import { useCart } from '../../context/CartContext';
import { navLinks } from '../../data/mock';
import s from './Header.module.scss';

export function Header() {
  const { count, pulse } = useCart();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // прячем шапку при скролле вниз, показываем при скролле вверх
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 140);
          last = y;
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  }, [menuOpen]);

  return (
    <>
      <header
        className={[s.header, hidden && !menuOpen && s.hidden, scrolled && s.scrolled].filter(Boolean).join(' ')}
      >
        <button
          className={[s.burger, menuOpen && s.burgerOpen].filter(Boolean).join(' ')}
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={s.nav}>
          {navLinks.map((l) => (
            <a key={l.label} href={l.href} className={s.navLink}>
              {l.label}
            </a>
          ))}
        </nav>

        <a href="#top" className={s.logo} aria-label="Соль Русского Севера — на главную">
          <img src={logo} alt="Соль Русского Севера" />
        </a>

        <div className={s.right}>
          <a href="#" className={s.search} aria-label="Поиск">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-4.2-4.2" />
            </svg>
          </a>
          <a href="#" className={s.cart}>
            <span className={s.cartLabel}>Корзина </span>
            <span key={pulse} className={pulse ? s.bump : undefined}>
              [{count}]
            </span>
          </a>
        </div>
      </header>

      <div className={[s.drawer, menuOpen && s.drawerOpen].filter(Boolean).join(' ')} aria-hidden={!menuOpen}>
        <nav>
          {navLinks.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              style={{ transitionDelay: menuOpen ? `${120 + i * 60}ms` : '0ms' }}
              onClick={() => setMenuOpen(false)}
              tabIndex={menuOpen ? 0 : -1}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <p>+7 (499) 994-99-83 · info@arcticsalt.ru</p>
      </div>
    </>
  );
}

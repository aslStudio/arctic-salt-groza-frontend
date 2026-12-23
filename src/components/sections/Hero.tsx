import { useEffect, useRef, useState, type PointerEvent } from 'react';
import hero from '../../assets/hero.jpg';
import macro from '../../assets/hero-macro.jpg';
import sticker from '../../assets/sticker.png';
import { Button } from '../ui/Button';
import { Eyebrow } from '../ui/Eyebrow';
import s from './Hero.module.scss';

const lines = ['Соль, сваренная', 'по технологии', 'XVI века'];

const LENS = 300;

export function Hero() {
  const photoRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const lensImgRef = useRef<HTMLImageElement>(null);
  const box = useRef({ left: 0, top: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const [lens, setLens] = useState(false);
  const [tapped, setTapped] = useState(false);

  // «лупа»: двигаем только transform двух слоёв — без перерисовки картинки.
  // Позиция обновляется не чаще раза в кадр, размеры кешируются на входе.
  const paint = () => {
    raf.current = 0;
    const { x, y } = pos.current;
    const tx = x - LENS / 2;
    const ty = y - LENS / 2;
    if (lensRef.current) lensRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    if (lensImgRef.current) lensImgRef.current.style.transform = `translate3d(${-tx}px, ${-ty}px, 0)`;
  };

  const measure = () => {
    const el = photoRef.current?.querySelector<HTMLElement>(`.${s.lensClip}`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    box.current = { left: r.left, top: r.top };
    el.style.setProperty('--iw', `${r.width}px`);
    el.style.setProperty('--ih', `${r.height}px`);
  };

  const track = (e: PointerEvent<HTMLDivElement>) => {
    pos.current = { x: e.clientX - box.current.left, y: e.clientY - box.current.top };
    if (!raf.current) raf.current = requestAnimationFrame(paint);
  };

  const onEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    measure();
    track(e);
    setLens(true);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    track(e);
  };

  useEffect(() => {
    // при скролле/ресайзе под неподвижным курсором координаты блока меняются
    const update = () => lens && measure();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      cancelAnimationFrame(raf.current);
    };
  }, [lens]);

  return (
    <section className={s.hero} id="top">
      <div className={s.copy}>
        <Eyebrow align="left" className={s.eye}>
          Чупа · Карелия · Белое море
        </Eyebrow>
        <h1 className={s.h1}>
          {lines.map((line, i) => (
            <span key={line} className={s[`l${i + 1}`]}>
              <span className={s.lineInner} style={{ animationDelay: `${150 + i * 120}ms` }}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        <div className={s.cta}>
          <Button href="#catalog" arrow>
            Перейти в каталог
          </Button>
        </div>
      </div>

      <div className={s.photoWrap}>
        <div
          ref={photoRef}
          className={[s.photo, lens && s.lensOn, tapped && s.tapped].filter(Boolean).join(' ')}
          onPointerEnter={onEnter}
          onPointerLeave={() => setLens(false)}
          onPointerMove={onMove}
          onClick={() => setTapped((v) => !v)}
        >
          <div className={s.frame}>
            <img src={hero} alt="Натуральная морская соль в стеклянной баночке" />
            <img src={macro} alt="" className={s.macro} aria-hidden decoding="async" />
            <div className={s.lensClip} aria-hidden>
              <div ref={lensRef} className={s.lens}>
                <div className={s.lensScale}>
                  <img ref={lensImgRef} src={macro} alt="" decoding="async" />
                </div>
              </div>
            </div>
          </div>
          <span className={s.hint}>
            <span className={s.hintDesktop}>Наведите — соль в макро</span>
            <span className={s.hintTouch}>Нажмите — соль в макро</span>
          </span>
        </div>

        <div className={s.stickerPos}>
          <div className={s.sticker}>
            <svg viewBox="0 0 200 200" aria-hidden className={s.ring}>
              <defs>
                <path id="heroStickerPath" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
              </defs>
              <text textLength={474} lengthAdjust="spacing">
                <textPath href="#heroStickerPath" textLength={474} lengthAdjust="spacing">
                  ЕДИНСТВЕННАЯ СОЛЕВАРНЯ В РОССИИ ✳ ЧУПА ✳
                </textPath>
              </text>
            </svg>
            <img src={sticker} alt="Единственная солеварня в России" />
          </div>
        </div>
      </div>
    </section>
  );
}

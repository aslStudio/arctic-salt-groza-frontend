import { useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';
import s from './Newsletter.module.scss';

export function Newsletter() {
  const [done, setDone] = useState(false);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setDone(true);
  };
  return (
    <section className={s.nl} id="news">
      <span className={s.title}>Узнавайте первыми</span>
      <form className={s.form} onSubmit={onSubmit}>
        {done ? (
          <p className={s.thanks}>Готово — первое письмо уже в пути ✳</p>
        ) : (
          <>
            <input type="email" required placeholder="Ваш e-mail" aria-label="Ваш e-mail" className={s.input} />
            <Button type="submit" className={s.btn}>
              <span className={s.full}>Подписаться</span>
              <span className={s.short}>OK</span>
            </Button>
          </>
        )}
      </form>
      <small className={s.small}>Раз в месяц: новые купажи, рецепты и дегустации</small>
    </section>
  );
}

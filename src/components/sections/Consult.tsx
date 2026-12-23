import { useState, type FormEvent } from 'react';
import expert from '../../assets/expert.jpg';
import { Button } from '../ui/Button';
import { Eyebrow } from '../ui/Eyebrow';
import { Reveal } from '../ui/Reveal';
import s from './Consult.module.scss';

export function Consult() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [agree, setAgree] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    // мок отправки
    window.setTimeout(() => setStatus('done'), 900);
  };

  return (
    <Reveal className={s.consult} variant="scale">
      <div className={s.left}>
        <Eyebrow align="left">Консультация</Eyebrow>
        <h2 className={s.h2}>Поможем подобрать соль для вас</h2>
        <p>Опишите вопрос о соли и питании — наш нутрициолог ответит в течение 48 часов.</p>
        <div className={s.expert}>
          <img src={expert} alt="" loading="lazy" />
          <div>
            <b>Эксперт Соли Русского Севера</b>
            <span>Нутрициолог, консультант по питанию</span>
          </div>
        </div>
      </div>

      {status === 'done' ? (
        <div className={s.done}>
          <div className={s.doneMark} aria-hidden>
            ✳
          </div>
          <h3>Спасибо! Вопрос отправлен</h3>
          <p>Ответим на почту в течение 48 часов.</p>
          <Button variant="light" onClick={() => setStatus('idle')}>
            Задать ещё вопрос
          </Button>
        </div>
      ) : (
        <form className={s.form} onSubmit={onSubmit}>
          <label className={s.field}>
            Имя
            <input required name="name" autoComplete="name" />
          </label>
          <label className={s.field}>
            E-mail
            <input required type="email" name="email" autoComplete="email" />
          </label>
          <label className={[s.field, s.full, s.optional].join(' ')}>
            Телефон (необязательно)
            <input type="tel" name="phone" autoComplete="tel" />
          </label>
          <label className={[s.field, s.full].join(' ')}>
            Ваш вопрос
            <textarea required name="question" rows={4} />
          </label>
          <label className={[s.check, s.full].join(' ')}>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required />
            <i aria-hidden />
            Согласен на обработку персональных данных
          </label>
          <div className={s.full}>
            <Button type="submit" arrow disabled={status === 'sending'} className={s.submit}>
              {status === 'sending' ? 'Отправляем…' : 'Задать вопрос эксперту'}
            </Button>
          </div>
        </form>
      )}
    </Reveal>
  );
}

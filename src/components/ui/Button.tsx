import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import s from './Button.module.scss';

type Common = {
  variant?: 'dark' | 'light';
  arrow?: boolean;
  wide?: boolean;
  className?: string;
  children: ReactNode;
};

type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

export function Button(props: AsLink | AsButton) {
  const { variant = 'dark', arrow, wide, className, children, ...rest } = props;
  const cls = [s.btn, variant === 'light' && s.light, wide && s.wide, className].filter(Boolean).join(' ');
  const inner = (
    <>
      <span className={s.label}>{children}</span>
      {arrow && (
        <b className={s.arrow} aria-hidden>
          ➛
        </b>
      )}
    </>
  );
  if ('href' in rest && rest.href !== undefined) {
    return (
      <a className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {inner}
      </a>
    );
  }
  return (
    <button className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {inner}
    </button>
  );
}

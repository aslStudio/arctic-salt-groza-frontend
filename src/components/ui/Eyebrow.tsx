import type { CSSProperties, ReactNode } from 'react';
import s from './Eyebrow.module.scss';

interface Props {
  children: ReactNode;
  align?: 'center' | 'left';
  className?: string;
  style?: CSSProperties;
}

/** Надзаголовок вида «✳ КАТАЛОГ ✳». */
export function Eyebrow({ children, align = 'center', className, style }: Props) {
  return (
    <div className={[s.eye, align === 'left' && s.left, className].filter(Boolean).join(' ')} style={style}>
      <i aria-hidden>✳</i>
      {children}
      <i aria-hidden>✳</i>
    </div>
  );
}

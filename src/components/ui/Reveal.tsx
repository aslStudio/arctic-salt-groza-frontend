import type { CSSProperties, ElementType, ReactNode } from 'react';
import { useInView } from '../../hooks/useInView';
import s from './Reveal.module.scss';

interface Props {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** задержка в мс — для «лесенки» */
  delay?: number;
  variant?: 'up' | 'fade' | 'scale';
  style?: CSSProperties;
  id?: string;
}

/** Плавное появление блока при попадании во вьюпорт. */
export function Reveal({ as: Tag = 'div', children, className, delay = 0, variant = 'up', style, id }: Props) {
  const [ref, inView] = useInView<HTMLElement>();
  return (
    <Tag
      ref={ref}
      id={id}
      className={[s.reveal, s[variant], inView && s.in, className].filter(Boolean).join(' ')}
      style={{ ...style, '--d': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

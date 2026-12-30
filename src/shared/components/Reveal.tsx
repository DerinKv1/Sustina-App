import { useRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { useInView } from 'motion/react';

type RevealProps = ComponentPropsWithoutRef<'div'> & {
  as?: 'div' | 'section';
  kind: 'chart' | 'table' | 'metrics';
};

export function Reveal({ as: Tag = 'div', kind, ...props }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const visible = useInView(ref, { once: true, amount: kind === 'chart' ? 0.15 : 'some' });

  return (
    <Tag
      {...props}
      ref={(element) => { ref.current = element; }}
      data-reveal={kind}
      data-in-view={visible || undefined}
    />
  );
}

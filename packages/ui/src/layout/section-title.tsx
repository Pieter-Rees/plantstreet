import type { HTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type SectionTitleProps = HTMLAttributes<HTMLHeadingElement>;

export function SectionTitle({ className, ...props }: SectionTitleProps) {
  return (
    <h2
      className={cn('mb-4 text-xl font-semibold tracking-tight text-foreground', className)}
      {...props}
    />
  );
}

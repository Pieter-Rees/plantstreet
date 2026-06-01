import type { HTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type SectionTitleProps = HTMLAttributes<HTMLHeadingElement>;

export function SectionTitle({ className, children, ...props }: SectionTitleProps) {
  return (
    <div className="section-divider">
      <h2
        className={cn(
          'font-display shrink-0 text-xl font-semibold tracking-tight text-foreground md:text-2xl',
          className,
        )}
        {...props}
      >
        {children}
      </h2>
    </div>
  );
}

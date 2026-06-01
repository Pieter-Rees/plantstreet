import type { HTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type PageTitleProps = HTMLAttributes<HTMLHeadingElement>;

export function PageTitle({ className, ...props }: PageTitleProps) {
  return (
    <h1
      className={cn(
        'font-display text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-4xl lg:text-[2.75rem]',
        className,
      )}
      {...props}
    />
  );
}

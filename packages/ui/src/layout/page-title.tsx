import type { HTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type PageTitleProps = HTMLAttributes<HTMLHeadingElement>;

export function PageTitle({ className, ...props }: PageTitleProps) {
  return (
    <h1
      className={cn('text-3xl font-bold tracking-tight text-foreground md:text-4xl', className)}
      {...props}
    />
  );
}

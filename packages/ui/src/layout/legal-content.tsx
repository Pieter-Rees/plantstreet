import type { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { PageTitle } from './page-title';

export type LegalContentProps = {
  title: string;
  children: ReactNode;
  className?: string;
};

export function LegalContent({ title, children, className }: LegalContentProps) {
  return (
    <article className={cn('max-w-3xl space-y-4 text-foreground', className)}>
      <PageTitle className="text-3xl">{title}</PageTitle>
      <div className="space-y-4 leading-relaxed text-muted-foreground [&_p]:text-base">
        {children}
      </div>
    </article>
  );
}

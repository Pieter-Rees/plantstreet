import type { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { PageTitle } from './page-title';

export type PageHeaderProps = {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
};

export function PageHeader({ title, description, children, className }: PageHeaderProps) {
  return (
    <header className={cn('mb-10 space-y-3', className)}>
      <PageTitle>{title}</PageTitle>
      {description ? (
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          {description}
        </p>
      ) : null}
      {children}
    </header>
  );
}

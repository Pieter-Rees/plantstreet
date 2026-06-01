import type { HTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type PageSectionProps = HTMLAttributes<HTMLElement>;

export function PageSection({ className, ...props }: PageSectionProps) {
  return <section className={cn('mb-8', className)} {...props} />;
}

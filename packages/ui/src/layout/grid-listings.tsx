import type { HTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type GridListingsProps = HTMLAttributes<HTMLDivElement>;

export function GridListings({ className, ...props }: GridListingsProps) {
  return (
    <div
      className={cn('grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6', className)}
      {...props}
    />
  );
}

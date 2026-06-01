import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

export type LiveRoomLayoutProps = {
  main: ReactNode;
  sidebar: ReactNode;
  className?: string;
};

export function LiveRoomLayout({ main, sidebar, className }: LiveRoomLayoutProps) {
  return (
    <div className={cn('mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]', className)}>
      <div>{main}</div>
      <div>{sidebar}</div>
    </div>
  );
}

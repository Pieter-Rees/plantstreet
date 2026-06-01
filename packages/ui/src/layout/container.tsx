import type { HTMLAttributes } from 'react';
import { cn } from '../lib/utils';

type ContainerSize = 'default' | 'wide' | 'narrow';

const sizeClasses: Record<ContainerSize, string> = {
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
  narrow: 'max-w-md',
};

export type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: ContainerSize;
};

export function Container({ size = 'default', className, ...props }: ContainerProps) {
  return (
    <div
      className={cn('mx-auto w-full px-4 py-8 md:px-6 md:py-10', sizeClasses[size], className)}
      {...props}
    />
  );
}

import { forwardRef, type VideoHTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type BroadcastVideoProps = VideoHTMLAttributes<HTMLVideoElement>;

export const BroadcastVideo = forwardRef<HTMLVideoElement, BroadcastVideoProps>(
  function BroadcastVideo({ className, ...props }, ref) {
    return (
      <video
        ref={ref}
        className={cn('aspect-video w-full max-w-2xl rounded-lg bg-black', className)}
        {...props}
      />
    );
  },
);

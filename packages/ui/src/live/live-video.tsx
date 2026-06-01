import { forwardRef, type VideoHTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export type LiveVideoProps = VideoHTMLAttributes<HTMLVideoElement>;

export const LiveVideo = forwardRef<HTMLVideoElement, LiveVideoProps>(function LiveVideo(
  { className, ...props },
  ref,
) {
  return (
    <video
      ref={ref}
      className={cn('aspect-video w-full rounded-lg bg-black', className)}
      {...props}
    />
  );
});

import { Leaf } from 'lucide-react';
import Link from 'next/link';
import { cn } from '../lib/utils';

export type AppBrandProps = {
  name?: string;
  subtitle?: string;
  href?: string;
  className?: string;
};

export function AppBrand({ name = 'Plantstreet', subtitle, href = '/', className }: AppBrandProps) {
  return (
    <Link href={href} className={cn('group inline-flex items-center gap-2.5', className)}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
        <Leaf className="size-5" strokeWidth={2.25} aria-hidden />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="font-display text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
          {name}
        </span>
        {subtitle ? (
          <span className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

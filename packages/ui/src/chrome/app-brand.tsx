import Link from 'next/link';
import { cn } from '../lib/utils';

export type AppBrandProps = {
  name?: string;
  subtitle?: string;
  href?: string;
  className?: string;
};

export function AppBrand({
  name = 'Plantstreet',
  subtitle,
  href = '/',
  className,
}: AppBrandProps) {
  return (
    <Link href={href} className={cn('group inline-flex flex-col gap-0.5', className)}>
      <span className="text-lg font-bold tracking-tight text-primary transition-colors group-hover:text-primary/90">
        {name}
      </span>
      {subtitle ? (
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {subtitle}
        </span>
      ) : null}
    </Link>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '../button';
import { cn } from '../lib/utils';
import { Container } from '../layout/container';
import { AppBrand } from './app-brand';

export type MarketplaceHeaderUser = {
  displayName: string;
};

export type MarketplaceHeaderProps = {
  user: MarketplaceHeaderUser | null;
  onLogout: () => void;
  brandName?: string;
};

const navLinks = [
  { href: '/live', label: 'Live' },
  { href: '/shop', label: 'Shop' },
];

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link href={href} className={cn('nav-link', isActive && 'nav-link-active')}>
      {label}
    </Link>
  );
}

export function MarketplaceHeader({
  user,
  onLogout,
  brandName = 'Plantstreet',
}: MarketplaceHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-card/90 shadow-soft backdrop-blur-md supports-[backdrop-filter]:bg-card/75">
      <Container className="flex h-16 items-center justify-between gap-4 py-0">
        <AppBrand name={brandName} />
        <nav className="flex items-center gap-1 sm:gap-1.5">
          {navLinks.map((link) => (
            <NavLink key={link.href} href={link.href} label={link.label} />
          ))}
          {user ? (
            <>
              <NavLink href="/orders" label="Orders" />
              <span className={cn('hidden px-2 text-sm text-muted-foreground sm:inline')}>
                {user.displayName}
              </span>
              <Button variant="ghost" size="sm" onClick={onLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                Log in
              </Link>
              <Button size="sm" className="rounded-full px-4" asChild>
                <Link href="/register">Sign up</Link>
              </Button>
            </>
          )}
        </nav>
      </Container>
    </header>
  );
}

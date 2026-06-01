'use client';

import Link from 'next/link';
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

export function MarketplaceHeader({
  user,
  onLogout,
  brandName = 'Plantstreet',
}: MarketplaceHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b bg-card/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <Container className="flex h-16 items-center justify-between py-0">
        <AppBrand name={brandName} />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/live" className="nav-link">
            Live
          </Link>
          <Link href="/shop" className="nav-link">
            Shop
          </Link>
          {user ? (
            <>
              <Link href="/orders" className="nav-link">
                Orders
              </Link>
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
              <Button size="sm" asChild>
                <Link href="/register">Sign up</Link>
              </Button>
            </>
          )}
        </nav>
      </Container>
    </header>
  );
}

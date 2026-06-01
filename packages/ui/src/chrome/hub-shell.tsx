'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Button } from '../button';
import { cn } from '../lib/utils';
import { AppBrand } from './app-brand';

export type HubNavItem = {
  href: string;
  label: string;
};

export const sellerHubNavItems: HubNavItem[] = [
  { href: '/', label: 'Dashboard' },
  { href: '/listings', label: 'Listings' },
  { href: '/live', label: 'Live' },
  { href: '/orders', label: 'Orders' },
  { href: '/settings', label: 'Store settings' },
  { href: '/connect', label: 'Payments' },
];

export type HubShellUser = {
  displayName: string;
};

export type HubShellProps = {
  children: ReactNode;
  user: HubShellUser | null;
  onLogout: () => void;
  navItems?: HubNavItem[];
  brandName?: string;
  marketplaceUrl?: string;
  pathname?: string;
};

export function HubShell({
  children,
  user,
  onLogout,
  navItems = sellerHubNavItems,
  brandName = 'Plantstreet',
  marketplaceUrl = 'http://localhost:3000',
  pathname: pathnameProp,
}: HubShellProps) {
  const pathnameFromHook = usePathname();
  const pathname = pathnameProp ?? pathnameFromHook;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="flex w-60 shrink-0 flex-col border-r bg-card shadow-sm">
        <div className="border-b p-5">
          <AppBrand name={brandName} subtitle="Seller Hub" href="/" />
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
                pathname === item.href && 'bg-primary text-primary-foreground hover:bg-primary/90',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="space-y-3 border-t p-4">
          <Link
            href={marketplaceUrl}
            className="block text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            ← Back to marketplace
          </Link>
          <p className="truncate text-sm text-muted-foreground">{user?.displayName}</p>
          <Button variant="outline" size="sm" className="w-full" onClick={onLogout}>
            Log out
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-6 md:p-8">{children}</main>
    </div>
  );
}

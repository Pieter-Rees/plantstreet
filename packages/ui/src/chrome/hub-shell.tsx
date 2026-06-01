'use client';

import { CreditCard, LayoutDashboard, Package, Radio, Settings, ShoppingBag } from 'lucide-react';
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

const navIcons: Record<string, ReactNode> = {
  '/': <LayoutDashboard className="size-4" aria-hidden />,
  '/listings': <Package className="size-4" aria-hidden />,
  '/live': <Radio className="size-4" aria-hidden />,
  '/orders': <ShoppingBag className="size-4" aria-hidden />,
  '/settings': <Settings className="size-4" aria-hidden />,
  '/connect': <CreditCard className="size-4" aria-hidden />,
};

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
      <aside className="flex w-64 shrink-0 flex-col border-r border-border/60 bg-card shadow-soft">
        <div className="border-b border-border/60 p-5">
          <AppBrand name={brandName} subtitle="Seller Hub" href="/" />
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 p-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                {navIcons[item.href]}
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-3 border-t border-border/60 p-4">
          <Link
            href={marketplaceUrl}
            className="block text-sm font-medium text-highlight transition-colors hover:text-highlight/80"
          >
            ← Back to marketplace
          </Link>
          <p className="truncate text-sm text-muted-foreground">{user?.displayName}</p>
          <Button variant="outline" size="sm" className="w-full rounded-full" onClick={onLogout}>
            Log out
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-surface/50 p-6 md:p-10">{children}</main>
    </div>
  );
}

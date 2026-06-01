'use client';

import { CookieBanner, MarketplaceHeader } from '@plantstreet/ui';
import { useAuth } from '@/lib/auth';

export function WebChrome({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <>
      <MarketplaceHeader user={user} onLogout={logout} />
      <main>{children}</main>
      <CookieBanner />
    </>
  );
}

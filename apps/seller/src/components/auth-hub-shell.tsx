'use client';

import { HubShell } from '@plantstreet/ui';
import { useAuth } from '@/lib/auth';

const marketplaceUrl = process.env.NEXT_PUBLIC_BUYER_URL ?? 'http://localhost:3000';

export function AuthHubShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <HubShell user={user} onLogout={logout} marketplaceUrl={marketplaceUrl}>
      {children}
    </HubShell>
  );
}

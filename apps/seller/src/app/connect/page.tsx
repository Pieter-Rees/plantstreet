'use client';

import { Button, Card, PageHeader } from '@plantstreet/ui';
import { AuthHubShell } from '@/components/auth-hub-shell';
import { useAuth } from '@/lib/auth';

export default function ConnectPage() {
  const { api } = useAuth();

  return (
    <AuthHubShell>
      <PageHeader
        title="Payments"
        description="Connect Stripe to receive EUR payouts from your sales."
      />
      <Card title="EU payouts">
        <p>Connect your Stripe account to receive EUR payouts from sales.</p>
        <Button
          onClick={async () => {
            const { url } = await api.post<{ url: string }>('/sellers/me/stripe/onboard', {});
            window.location.href = url;
          }}
        >
          Complete onboarding
        </Button>
      </Card>
    </AuthHubShell>
  );
}

'use client';

import { Button, Input, PageHeader } from '@plantstreet/ui';
import { useState } from 'react';
import { AuthHubShell } from '@/components/auth-hub-shell';
import { useAuth } from '@/lib/auth';

export default function SettingsPage() {
  const { api } = useAuth();
  const [returnPolicy, setReturnPolicy] = useState(
    '14-day returns per EU consumer law where applicable.',
  );

  return (
    <AuthHubShell>
      <PageHeader
        title="Store settings"
        description="Policies and preferences for your storefront."
      />
      <Input
        label="Return policy"
        value={returnPolicy}
        onChange={(e) => setReturnPolicy(e.target.value)}
      />
      <Button
        onClick={() =>
          api.put('/sellers/me/settings', {
            returnPolicy,
            vacationMode: false,
          })
        }
      >
        Save
      </Button>
    </AuthHubShell>
  );
}

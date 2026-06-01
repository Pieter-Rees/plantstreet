'use client';

import { Button, Card, Input, PageHeader } from '@plantstreet/ui';
import { useCallback, useEffect, useState } from 'react';
import { AuthHubShell } from '@/components/auth-hub-shell';
import { useAuth } from '@/lib/auth';

export default function ListingsPage() {
  const { api, user } = useAuth();
  const [listings, setListings] = useState<
    Array<{ id: string; title: string; priceCents: number }>
  >([]);
  const [title, setTitle] = useState('');
  const [priceCents, setPriceCents] = useState('2500');

  const load = useCallback(
    () => api.get<typeof listings>('/catalog/seller/listings').then(setListings),
    [api],
  );

  useEffect(() => {
    if (user?.role === 'seller' || user?.role === 'admin') {
      void load();
    }
  }, [user, load]);

  return (
    <AuthHubShell>
      <PageHeader
        title="Listings"
        description="Create and manage products for your shop and live shows."
      />
      <Card title="New listing">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Input
          label="Price (cents)"
          value={priceCents}
          onChange={(e) => setPriceCents(e.target.value)}
        />
        <Button
          onClick={async () => {
            await api.post('/catalog/seller/listings', {
              title,
              priceCents: parseInt(priceCents, 10),
              quantity: 1,
              category: 'plants',
              allowsLocalPickup: true,
            });
            setTitle('');
            load();
          }}
        >
          Create listing
        </Button>
      </Card>
      {listings.map((l) => (
        <Card key={l.id} title={l.title}>
          €{(l.priceCents / 100).toFixed(2)}
        </Card>
      ))}
    </AuthHubShell>
  );
}

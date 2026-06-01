'use client';

import { Button, Card, Input, PageHeader } from '@plantstreet/ui';
import { useEffect, useState } from 'react';
import { AuthHubShell } from '@/components/auth-hub-shell';
import { useAuth } from '@/lib/auth';

export default function OrdersPage() {
  const { api, user } = useAuth();
  const [orders, setOrders] = useState<
    Array<{ id: string; status: string; totalCents: number; buyer: { displayName: string } }>
  >([]);
  const [tracking, setTracking] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user?.role === 'seller' || user?.role === 'admin') {
      api.get<typeof orders>('/orders/seller').then(setOrders);
    }
  }, [api, user]);

  return (
    <AuthHubShell>
      <PageHeader title="Orders" description="Fulfill paid orders and add tracking details." />
      {orders.map((order) => (
        <Card key={order.id} title={order.buyer.displayName}>
          <p>
            €{(order.totalCents / 100).toFixed(2)} — {order.status}
          </p>
          {order.status === 'paid' ? (
            <>
              <Input
                label="Tracking number"
                value={tracking[order.id] ?? ''}
                onChange={(e) => setTracking((t) => ({ ...t, [order.id]: e.target.value }))}
              />
              <Button
                onClick={() =>
                  api.post(`/orders/seller/${order.id}/ship`, {
                    trackingNumber: tracking[order.id],
                  })
                }
              >
                Mark shipped
              </Button>
            </>
          ) : null}
        </Card>
      ))}
    </AuthHubShell>
  );
}

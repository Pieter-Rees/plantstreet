'use client';

import { Card, Container, PageHeader } from '@plantstreet/ui';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';

export default function OrdersPage() {
  const { api, user } = useAuth();
  const [orders, setOrders] = useState<
    Array<{ id: string; status: string; totalCents: number; seller: { shopName: string } }>
  >([]);

  useEffect(() => {
    if (!user) return;
    api
      .get<typeof orders>('/orders/buyer')
      .then(setOrders)
      .catch(() => setOrders([]));
  }, [api, user]);

  if (!user) {
    return <Container>Please log in to view orders.</Container>;
  }

  return (
    <Container>
      <PageHeader title="Your orders" description="Track purchases from live shows and the shop." />
      {orders.map((order) => (
        <Card key={order.id} title={order.seller.shopName}>
          <p>Status: {order.status}</p>
          <p>Total: €{(order.totalCents / 100).toFixed(2)}</p>
        </Card>
      ))}
    </Container>
  );
}

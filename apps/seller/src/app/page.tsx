'use client';

import { Card, Container, GridListings, PageHeader } from '@plantstreet/ui';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AuthHubShell } from '@/components/auth-hub-shell';
import { useAuth } from '@/lib/auth';

export default function DashboardPage() {
  const { api, user } = useAuth();
  const [shows, setShows] = useState<unknown[]>([]);
  const [orders, setOrders] = useState<unknown[]>([]);

  useEffect(() => {
    if (!user || user.role === 'buyer') return;
    api
      .get<unknown[]>('/live/seller/shows')
      .then(setShows)
      .catch(() => undefined);
    api
      .get<unknown[]>('/orders/seller')
      .then(setOrders)
      .catch(() => undefined);
  }, [api, user]);

  if (!user) {
    return (
      <Container>
        <p>
          <Link href="/login">Log in</Link> to access Seller Hub
        </p>
      </Container>
    );
  }

  return (
    <AuthHubShell>
      <PageHeader
        title="Dashboard"
        description="Overview of your store activity and quick actions."
      />
      <GridListings>
        <Card title="Upcoming lives">{shows.length} shows</Card>
        <Card title="Orders">{orders.length} recent</Card>
        <Card title="Quick actions">
          <Link href="/live/new">Schedule a live →</Link>
        </Card>
      </GridListings>
      {user.role === 'buyer' ? (
        <Card title="Become a seller">
          <Link href="/apply">Apply to sell on Plantstreet →</Link>
        </Card>
      ) : null}
    </AuthHubShell>
  );
}

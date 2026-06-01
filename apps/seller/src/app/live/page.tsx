'use client';

import Link from 'next/link';
import { Button, Card, PageHeader } from '@plantstreet/ui';
import { useEffect, useState } from 'react';
import { AuthHubShell } from '@/components/auth-hub-shell';
import { useAuth } from '@/lib/auth';

export default function LivePage() {
  const { api, user } = useAuth();
  const [shows, setShows] = useState<Array<{ id: string; title: string; status: string }>>([]);

  useEffect(() => {
    if (user?.role === 'seller' || user?.role === 'admin') {
      api.get<typeof shows>('/live/seller/shows').then(setShows);
    }
  }, [api, user]);

  return (
    <AuthHubShell>
      <PageHeader
        title="Live shows"
        description="Schedule streams and open the broadcast studio when you're ready."
      >
        <Link href="/live/new">
          <Button>Schedule new show</Button>
        </Link>
      </PageHeader>
      {shows.map((show) => (
        <Card key={show.id} title={show.title}>
          <p>Status: {show.status}</p>
          {show.status === 'scheduled' ? (
            <Link href={`/live/${show.id}/broadcast`}>
              <Button>Go live</Button>
            </Link>
          ) : null}
          {show.status === 'live' ? (
            <Link href={`/live/${show.id}/broadcast`}>
              <Button variant="secondary">Open studio</Button>
            </Link>
          ) : null}
        </Card>
      ))}
    </AuthHubShell>
  );
}

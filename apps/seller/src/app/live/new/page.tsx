'use client';

import { Button, Input, PageHeader } from '@plantstreet/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthHubShell } from '@/components/auth-hub-shell';
import { useAuth } from '@/lib/auth';

export default function NewLivePage() {
  const { api } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');

  return (
    <AuthHubShell>
      <PageHeader
        title="Schedule live show"
        description="Set a title and time for your next stream."
      />
      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Input
        label="Scheduled at (ISO)"
        type="datetime-local"
        value={scheduledAt}
        onChange={(e) => setScheduledAt(e.target.value)}
      />
      <Button
        onClick={async () => {
          const show = await api.post<{ id: string }>('/live/seller/shows', {
            title,
            scheduledAt: new Date(scheduledAt).toISOString(),
          });
          router.push(`/live/${show.id}/broadcast`);
        }}
      >
        Create show
      </Button>
    </AuthHubShell>
  );
}

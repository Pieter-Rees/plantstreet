'use client';

import { BroadcastVideo, Button, Card, PageHeader } from '@plantstreet/ui';
import { Room, RoomEvent, Track } from 'livekit-client';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AuthHubShell } from '@/components/auth-hub-shell';
import { useAuth } from '@/lib/auth';

export default function BroadcastPage() {
  const { id } = useParams<{ id: string }>();
  const { api } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [listings, setListings] = useState<Array<{ id: string; title: string }>>([]);
  const [pinListingId, setPinListingId] = useState('');
  const [status, setStatus] = useState('connecting');

  useEffect(() => {
    api.get<typeof listings>('/catalog/seller/listings').then(setListings);
  }, [api]);

  useEffect(() => {
    let room: Room | null = null;
    (async () => {
      await api.post(`/live/seller/shows/${id}/start`, {});
      const tokens = await api.get<{ token: string; livekitUrl: string }>(
        `/live/seller/shows/${id}/host-token`,
      );
      room = new Room();
      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Video && videoRef.current) {
          track.attach(videoRef.current);
        }
      });
      await room.connect(tokens.livekitUrl, tokens.token);
      await room.localParticipant.setCameraEnabled(true);
      await room.localParticipant.setMicrophoneEnabled(true);
      setStatus('live');
    })().catch(() => setStatus('error'));
    return () => {
      void room?.disconnect();
    };
  }, [api, id]);

  return (
    <AuthHubShell>
      <PageHeader title="Broadcast studio" description={`Status: ${status}`} />
      <BroadcastVideo ref={videoRef} autoPlay muted playsInline />
      <Card title="Pin product">
        <select value={pinListingId} onChange={(e) => setPinListingId(e.target.value)}>
          <option value="">Select listing</option>
          {listings.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
        </select>
        <Button
          onClick={() => api.post(`/live/seller/shows/${id}/pin`, { listingId: pinListingId })}
        >
          Pin to show
        </Button>
      </Card>
      <Button
        variant="destructive"
        onClick={async () => {
          await api.post(`/live/seller/shows/${id}/end`, {});
          setStatus('ended');
        }}
      >
        End show
      </Button>
    </AuthHubShell>
  );
}

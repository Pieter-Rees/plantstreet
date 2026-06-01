import { Container } from '@plantstreet/ui';
import { LiveRoomClient } from './live-room-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default async function LiveShowPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${API_URL}/live/shows/${id}`, { cache: 'no-store' });
  if (!res.ok) {
    return <Container>Show not found</Container>;
  }
  const show = await res.json();
  return <LiveRoomClient show={show} />;
}

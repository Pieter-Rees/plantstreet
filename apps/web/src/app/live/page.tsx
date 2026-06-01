import Link from 'next/link';
import { Badge, Card, Container, GridListings, PageHeader } from '@plantstreet/ui';

export const dynamic = 'force-dynamic';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default async function LiveListPage() {
  type Show = { id: string; title: string; status: string; seller: { shopName: string } };
  let shows: Show[] = [];
  try {
    const res = await fetch(`${API_URL}/live/shows`, { cache: 'no-store' });
    if (res.ok) shows = await res.json();
  } catch {
    shows = [];
  }

  return (
    <Container>
      <PageHeader
        title="Live shows"
        description="Watch sellers go live, chat with the community, and shop in real time."
      />
      <GridListings>
        {shows.map((show) => (
          <Card key={show.id} title={show.seller.shopName}>
            <p className="text-muted-foreground">{show.title}</p>
            <div className="mt-2">
              {show.status === 'live' ? (
                <Badge variant="live">LIVE</Badge>
              ) : (
                <Badge variant="secondary">Upcoming</Badge>
              )}
            </div>
            <p className="mt-4">
              <Link href={`/live/${show.id}`} className="font-medium text-primary hover:underline">
                Join show →
              </Link>
            </p>
          </Card>
        ))}
      </GridListings>
    </Container>
  );
}

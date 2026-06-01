import Link from 'next/link';
import { Badge, Button, Card, Container, GridListings, PageHeader } from '@plantstreet/ui';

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
        {shows.length === 0 ? (
          <Card title="No live shows" description="The greenhouse is quiet right now.">
            Check back later or browse the shop for available listings.
          </Card>
        ) : (
          shows.map((show) => (
            <Card key={show.id} title={show.seller.shopName}>
              <p className="text-muted-foreground">{show.title}</p>
              <div className="mt-3">
                {show.status === 'live' ? (
                  <Badge variant="live">Live</Badge>
                ) : (
                  <Badge variant="secondary">Upcoming</Badge>
                )}
              </div>
              <div className="mt-5">
                <Button variant="secondary" size="sm" asChild>
                  <Link href={`/live/${show.id}`}>Join show</Link>
                </Button>
              </div>
            </Card>
          ))
        )}
      </GridListings>
    </Container>
  );
}

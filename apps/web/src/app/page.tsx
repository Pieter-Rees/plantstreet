import Link from 'next/link';
import { Badge, Button, Card, Container, GridListings, PageSection, PageTitle, SectionTitle } from '@plantstreet/ui';

export const dynamic = 'force-dynamic';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function getLiveShows() {
  try {
    const res = await fetch(`${API_URL}/live/shows`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const shows = await getLiveShows();

  return (
    <Container>
      <PageSection className="rounded-2xl border bg-gradient-to-br from-card via-background to-secondary/50 p-8 md:p-12">
        <PageTitle className="max-w-2xl text-4xl md:text-5xl">
          Real connections. Live shopping for Europe.
        </PageTitle>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          Discover rare plants and collectibles from trusted EU sellers — watch live, chat, and buy
          instantly.
        </p>
        <div className="mt-6">
          <Button size="lg" asChild>
            <Link href="/live">Explore live shows</Link>
          </Button>
        </div>
      </PageSection>

      <SectionTitle>Live now &amp; upcoming</SectionTitle>
      <GridListings>
        {shows.length === 0 ? (
          <Card title="No shows yet">Be the first seller to go live on Plantstreet.</Card>
        ) : (
          shows.map(
            (show: {
              id: string;
              title: string;
              status: string;
              seller: { shopName: string; slug: string };
            }) => (
              <Card key={show.id} title={show.seller.shopName}>
                <p className="text-muted-foreground">{show.title}</p>
                <div className="mt-2">
                  {show.status === 'live' ? (
                    <Badge variant="live">LIVE</Badge>
                  ) : (
                    <Badge variant="secondary">Scheduled</Badge>
                  )}
                </div>
                <div className="mt-4">
                  <Button variant="secondary" size="sm" asChild>
                    <Link href={`/live/${show.id}`}>Watch</Link>
                  </Button>
                </div>
              </Card>
            ),
          )
        )}
      </GridListings>
    </Container>
  );
}

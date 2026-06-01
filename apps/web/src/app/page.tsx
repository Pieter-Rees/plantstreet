import Link from 'next/link';
import {
  Badge,
  Button,
  Card,
  Container,
  GridListings,
  PageSection,
  PageTitle,
  SectionTitle,
} from '@plantstreet/ui';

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
      <PageSection className="hero-glow relative overflow-hidden rounded-3xl border border-border/50 p-8 md:p-14">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            European live marketplace
          </p>
          <PageTitle className="text-4xl leading-[1.1] md:text-5xl lg:text-[3.25rem]">
            Real connections. <span className="text-highlight">Live shopping</span> for Europe.
          </PageTitle>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            Discover rare plants and collectibles from trusted EU sellers — watch live, chat with
            growers, and buy instantly.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/live">Explore live shows →</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/shop">Browse shop</Link>
            </Button>
          </div>
        </div>
        <div
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-primary/8 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-20 right-1/4 size-48 rounded-full bg-highlight/10 blur-3xl"
          aria-hidden
        />
      </PageSection>

      <SectionTitle>Live now &amp; upcoming</SectionTitle>
      <GridListings>
        {shows.length === 0 ? (
          <Card title="No shows yet" description="The stage is empty — for now.">
            Be the first seller to go live on Plantstreet.
          </Card>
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
                <div className="mt-3">
                  {show.status === 'live' ? (
                    <Badge variant="live">Live</Badge>
                  ) : (
                    <Badge variant="secondary">Scheduled</Badge>
                  )}
                </div>
                <div className="mt-5">
                  <Button variant="secondary" size="sm" asChild>
                    <Link href={`/live/${show.id}`}>Watch show</Link>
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

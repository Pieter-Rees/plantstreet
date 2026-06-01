import Link from 'next/link';
import { Card, Container, GridListings, PageHeader, SectionTitle } from '@plantstreet/ui';

export const dynamic = 'force-dynamic';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default async function SellerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let res: Response;
  try {
    res = await fetch(`${API_URL}/sellers/${slug}`, { cache: 'no-store' });
  } catch {
    return <Container>Seller not found</Container>;
  }
  if (!res.ok) {
    return <Container>Seller not found</Container>;
  }
  const seller = await res.json();

  return (
    <Container>
      <PageHeader title={seller.shopName} description={seller.description} />
      <SectionTitle>Live shows</SectionTitle>
      {seller.liveShows.map((show: { id: string; title: string; status: string }) => (
        <Card key={show.id} title={show.title}>
          <Link href={`/live/${show.id}`}>Watch →</Link>
        </Card>
      ))}
      <SectionTitle>Listings</SectionTitle>
      <GridListings>
        {seller.listings.map((listing: { id: string; title: string; priceCents: number }) => (
          <Card key={listing.id} title={listing.title}>
            <p>€{(listing.priceCents / 100).toFixed(2)}</p>
          </Card>
        ))}
      </GridListings>
    </Container>
  );
}

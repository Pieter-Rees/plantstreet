import { Card, Container, GridListings, PageHeader } from '@plantstreet/ui';
import Link from 'next/link';
import { ListingBuyButton } from '@/components/listing-buy-button';

export const dynamic = 'force-dynamic';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default async function ShopPage() {
  let data = {
    items: [] as Array<{
      id: string;
      title: string;
      priceCents: number;
      seller: { shopName: string; slug: string };
    }>,
  };
  try {
    const res = await fetch(`${API_URL}/catalog/listings`, { cache: 'no-store' });
    if (res.ok) data = await res.json();
  } catch {
    /* empty shop */
  }

  return (
    <Container>
      <PageHeader
        title="Shop"
        description="Browse listings from EU sellers — buy now or catch them live."
      />
      <GridListings>
        {data.items.map((item) => (
          <Card key={item.id} title={item.title}>
            <p>
              <Link href={`/sellers/${item.seller.slug}`}>{item.seller.shopName}</Link>
            </p>
            <ListingBuyButton listingId={item.id} title={item.title} priceCents={item.priceCents} />
          </Card>
        ))}
      </GridListings>
    </Container>
  );
}

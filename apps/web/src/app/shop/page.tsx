import Link from 'next/link';
import { Card, Container, GridListings, PageHeader } from '@plantstreet/ui';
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
        {data.items.length === 0 ? (
          <Card title="Nothing listed yet" description="Check back soon or catch a live show.">
            New listings appear here as sellers add inventory.
          </Card>
        ) : (
          data.items.map((item) => (
            <Card key={item.id} title={item.title}>
              <p className="text-sm text-muted-foreground">
                <Link
                  href={`/sellers/${item.seller.slug}`}
                  className="font-medium text-primary transition-colors hover:text-primary/80"
                >
                  {item.seller.shopName}
                </Link>
              </p>
              <p className="mt-2 font-display text-xl font-semibold text-foreground">
                €{(item.priceCents / 100).toFixed(2)}
              </p>
              <div className="mt-4">
                <ListingBuyButton
                  listingId={item.id}
                  title={item.title}
                  priceCents={item.priceCents}
                />
              </div>
            </Card>
          ))
        )}
      </GridListings>
    </Container>
  );
}

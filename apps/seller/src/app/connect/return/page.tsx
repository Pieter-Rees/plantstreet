import { Card, Container } from '@plantstreet/ui';
import Link from 'next/link';

export default function ConnectReturnPage() {
  return (
    <Container>
      <Card title="Stripe connected">
        <p>
          Your payout account setup is in progress. You can start listing once charges are enabled.
        </p>
        <Link href="/">Back to dashboard</Link>
      </Card>
    </Container>
  );
}

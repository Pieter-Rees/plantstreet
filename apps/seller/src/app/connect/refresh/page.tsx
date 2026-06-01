import Link from 'next/link';
import { Button, Container } from '@plantstreet/ui';

export default function ConnectRefreshPage() {
  return (
    <Container>
      <p>Your Stripe session expired.</p>
      <Link href="/connect">
        <Button>Try again</Button>
      </Link>
    </Container>
  );
}

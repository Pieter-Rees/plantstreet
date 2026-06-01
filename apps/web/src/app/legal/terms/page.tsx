import { Container, LegalContent } from '@plantstreet/ui';

export const dynamic = 'force-dynamic';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default async function TermsPage() {
  let terms = {
    title: 'Terms of Service',
    summary: 'Marketplace terms for buyers and sellers on Plantstreet.',
  };
  try {
    const res = await fetch(`${API_URL}/compliance/legal/terms`);
    if (res.ok) terms = await res.json();
  } catch {
    /* fallback */
  }

  return (
    <Container>
      <LegalContent title={terms.title}>
        <p>{terms.summary}</p>
      </LegalContent>
    </Container>
  );
}

import { Container, LegalContent } from '@plantstreet/ui';

export const dynamic = 'force-dynamic';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default async function PrivacyPage() {
  let policy = {
    title: 'Privacy Policy',
    summary: 'Plantstreet processes personal data under GDPR for EU users.',
    contact: 'privacy@plantstreet.eu',
  };
  try {
    const res = await fetch(`${API_URL}/compliance/legal/privacy`);
    if (res.ok) policy = await res.json();
  } catch {
    /* use fallback when API unavailable at build */
  }

  return (
    <Container>
      <LegalContent title={policy.title}>
        <p>{policy.summary}</p>
        <p>Contact: {policy.contact ?? 'privacy@plantstreet.eu'}</p>
      </LegalContent>
    </Container>
  );
}

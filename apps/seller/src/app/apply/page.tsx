'use client';

import { AuthPage, Button, Container, Input } from '@plantstreet/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

export default function ApplyPage() {
  const { api, user } = useAuth();
  const router = useRouter();
  const [shopName, setShopName] = useState('');
  const [countryCode, setCountryCode] = useState('NL');

  if (!user) {
    return (
      <Container>
        <a href="/login">Log in</a> to apply
      </Container>
    );
  }

  return (
    <AuthPage title="Apply to sell" className="max-w-lg" showBrand brandSubtitle="Seller Hub">
      <Input label="Shop name" value={shopName} onChange={(e) => setShopName(e.target.value)} />
      <Input
        label="Country (ISO)"
        value={countryCode}
        onChange={(e) => setCountryCode(e.target.value)}
      />
      <Button
        onClick={async () => {
          await api.post('/sellers/apply', {
            shopName,
            countryCode,
            businessType: 'individual',
          });
          router.push('/');
        }}
      >
        Submit application
      </Button>
    </AuthPage>
  );
}

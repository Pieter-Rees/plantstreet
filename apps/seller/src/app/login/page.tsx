'use client';

import { AuthPage, Button, Input } from '@plantstreet/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

export default function SellerLoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <AuthPage title="Log in" showBrand brandSubtitle="Seller Hub">
      <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button
        onClick={async () => {
          await login(email, password);
          router.push('/');
        }}
      >
        Log in
      </Button>
    </AuthPage>
  );
}

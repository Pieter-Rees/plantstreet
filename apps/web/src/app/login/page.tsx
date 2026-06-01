'use client';

import { AuthPage, Button, FormError, Input } from '@plantstreet/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <AuthPage
      title="Log in"
      showBrand
      footer={
        <p>
          No account? <Link href="/register">Sign up</Link>
        </p>
      }
    >
      <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <FormError>{error}</FormError>
      <Button
        onClick={async () => {
          try {
            await login(email, password);
            router.push('/');
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Login failed');
          }
        }}
      >
        Log in
      </Button>
    </AuthPage>
  );
}

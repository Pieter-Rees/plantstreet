'use client';

import { AuthPage, Button, FormError, Input } from '@plantstreet/ui';
import { registerSchema } from '@plantstreet/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

function validateRegistration(email: string, password: string, displayName: string) {
  const result = registerSchema.safeParse({ email, password, displayName });
  if (result.success) {
    return null;
  }

  return result.error.issues.map((issue) => issue.message).join('. ');
}

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submitRegistration = async () => {
    const validationError = validateRegistration(email, password, displayName);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      await register(email, password, displayName);
      router.push('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
    }
  };

  return (
    <AuthPage
      title="Create account"
      showBrand
      footer={
        <p>
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submitRegistration();
        }}
      >
        <Input
          label="Display name"
          value={displayName}
          minLength={2}
          required
          onChange={(e) => setDisplayName(e.target.value)}
        />
        <Input
          label="Email"
          type="email"
          value={email}
          required
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          value={password}
          minLength={8}
          required
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="text-sm text-muted-foreground">Password must be at least 8 characters.</p>
        <FormError>{error}</FormError>
        <Button type="submit">Sign up</Button>
      </form>
    </AuthPage>
  );
}

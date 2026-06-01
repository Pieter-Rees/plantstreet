'use client';

import { Button, Card, FormError } from '@plantstreet/ui';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

type ListingBuyButtonProps = {
  listingId: string;
  title: string;
  priceCents: number;
  liveShowId?: string;
};

export function ListingBuyButton({
  listingId,
  title,
  priceCents,
  liveShowId,
}: ListingBuyButtonProps) {
  const { isAuthenticated, authReady, api, logout } = useAuth();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authReady) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <p>
        <Link href="/login">Log in</Link> to buy
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        disabled={loading}
        onClick={async () => {
          setError('');
          setSuccess('');
          setLoading(true);
          try {
            const checkout = await api.post<{
              orderId: string;
              devMode?: boolean;
            }>('/checkout', {
              listingId,
              quantity: 1,
              liveShowId,
              shippingMethod: 'local_pickup',
            });

            if (checkout.devMode) {
              await api.post('/checkout/dev-confirm', { orderId: checkout.orderId });
            }

            setSuccess(`Purchased ${title} for €${(priceCents / 100).toFixed(2)}`);
          } catch (e) {
            const message = e instanceof Error ? e.message : 'Checkout failed';
            if (message === 'Please log in again') {
              logout();
            }
            setError(message);
          } finally {
            setLoading(false);
          }
        }}
      >
        Buy now — €{(priceCents / 100).toFixed(2)}
      </Button>
      <FormError>{error}</FormError>
      {success ? <p className="text-sm text-primary">{success}</p> : null}
    </div>
  );
}

type CheckoutPanelProps = {
  clientSecret: string | null;
  orderId: string | null;
  devMode: boolean;
  onComplete: () => void;
  onDevConfirm: () => Promise<void>;
};

export function CheckoutPanel({
  clientSecret,
  orderId,
  devMode,
  onComplete,
  onDevConfirm,
}: CheckoutPanelProps) {
  if (!clientSecret || !orderId) {
    return null;
  }

  if (devMode) {
    return (
      <Card title="Checkout">
        <p className="text-sm text-muted-foreground">Dev payment mode — no Stripe card required.</p>
        <Button
          onClick={async () => {
            await onDevConfirm();
            onComplete();
          }}
        >
          Confirm payment
        </Button>
      </Card>
    );
  }

  return (
    <Card title="Checkout">
      <p className="text-sm text-muted-foreground">
        Stripe payment form would appear here in production.
      </p>
    </Card>
  );
}

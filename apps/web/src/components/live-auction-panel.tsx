'use client';

import { Badge, Button, Card, FormError, Input } from '@plantstreet/ui';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

type AuctionState = {
  id: string;
  startPriceCents: number;
  currentBidCents: number | null;
  bidIncrementCents: number;
  buyNowPriceCents: number | null;
  listing: { id: string; title: string };
  highBidder?: { id: string; displayName: string } | null;
};

type LiveAuctionPanelProps = {
  showId: string;
  auction: AuctionState | null;
  onAuctionChange: (auction: AuctionState | null) => void;
};

function getMinimumBid(auction: AuctionState) {
  if (auction.currentBidCents == null) {
    return auction.startPriceCents;
  }
  return auction.currentBidCents + auction.bidIncrementCents;
}

export function LiveAuctionPanel({ showId, auction, onAuctionChange }: LiveAuctionPanelProps) {
  const { isAuthenticated, authReady, api, logout } = useAuth();
  const [bidAmount, setBidAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!auction) {
    return (
      <Card title="Live auction">
        <p className="text-sm text-muted-foreground">
          Waiting for the seller to start the next lot.
        </p>
      </Card>
    );
  }

  const minimumBid = getMinimumBid(auction);

  const completeDevCheckout = async (checkout: { orderId: string; devMode?: boolean }) => {
    if (checkout.devMode) {
      await api.post('/checkout/dev-confirm', { orderId: checkout.orderId });
    }
  };

  return (
    <Card title="Live auction">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <strong>{auction.listing.title}</strong>
          <Badge variant="live">Bidding</Badge>
        </div>
        <p>
          Current bid:{' '}
          <strong>
            €{((auction.currentBidCents ?? auction.startPriceCents) / 100).toFixed(2)}
          </strong>
        </p>
        {auction.highBidder ? (
          <p className="text-sm text-muted-foreground">
            High bidder: {auction.highBidder.displayName}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Starting bid: €{(auction.startPriceCents / 100).toFixed(2)}
          </p>
        )}
        {auction.buyNowPriceCents ? (
          <p className="text-sm text-muted-foreground">
            Buy now: €{(auction.buyNowPriceCents / 100).toFixed(2)}
          </p>
        ) : null}

        {authReady && isAuthenticated ? (
          <div className="space-y-2">
            <Input
              label={`Your bid (min €${(minimumBid / 100).toFixed(2)})`}
              type="number"
              value={bidAmount}
              onChange={(event) => setBidAmount(event.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={loading}
                onClick={async () => {
                  setError('');
                  setSuccess('');
                  setLoading(true);
                  try {
                    const amountCents = Math.round(Number(bidAmount) * 100);
                    const result = await api.post<{
                      auction: AuctionState;
                      checkout?: { orderId: string; devMode?: boolean };
                    }>(`/live/shows/${showId}/bids`, { amountCents });

                    if (result.checkout) {
                      await completeDevCheckout(result.checkout);
                      setSuccess('Buy-now purchase complete!');
                      onAuctionChange(null);
                    } else {
                      onAuctionChange(result.auction);
                      setBidAmount('');
                      setSuccess('Bid placed!');
                    }
                  } catch (e) {
                    const message = e instanceof Error ? e.message : 'Bid failed';
                    if (message === 'Please log in again') {
                      logout();
                    }
                    setError(message);
                  } finally {
                    setLoading(false);
                  }
                }}
              >
                Place bid
              </Button>
              {auction.buyNowPriceCents ? (
                <Button
                  variant="secondary"
                  disabled={loading}
                  onClick={async () => {
                    setError('');
                    setSuccess('');
                    setLoading(true);
                    try {
                      const result = await api.post<{
                        checkout: { orderId: string; devMode?: boolean };
                      }>(`/live/shows/${showId}/buy-now`, {});
                      await completeDevCheckout(result.checkout);
                      setSuccess('Buy-now purchase complete!');
                      onAuctionChange(null);
                    } catch (e) {
                      const message = e instanceof Error ? e.message : 'Buy now failed';
                      if (message === 'Please log in again') {
                        logout();
                      }
                      setError(message);
                    } finally {
                      setLoading(false);
                    }
                  }}
                >
                  Buy now
                </Button>
              ) : null}
            </div>
          </div>
        ) : (
          <p>
            <a href="/login">Log in</a> to bid
          </p>
        )}
        <FormError>{error}</FormError>
        {success ? <p className="text-sm text-primary">{success}</p> : null}
      </div>
    </Card>
  );
}

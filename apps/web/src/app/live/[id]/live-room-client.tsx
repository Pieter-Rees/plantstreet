'use client';

import {
  Badge,
  Card,
  ChatPanel,
  Container,
  GridListings,
  LiveRoomLayout,
  LiveVideo,
} from '@plantstreet/ui';
import { useEffect, useRef, useState } from 'react';
import { CheckoutPanel, ListingBuyButton } from '@/components/listing-buy-button';
import { LiveAuctionPanel } from '@/components/live-auction-panel';
import { useAuth } from '@/lib/auth';
import { connectLiveSocket } from '@/lib/realtime';

type Show = {
  id: string;
  title: string;
  status: string;
  viewerCount: number;
  pinnedProducts: Array<{
    listing: {
      id: string;
      title: string;
      priceCents: number;
      images: Array<{ url: string }>;
    };
  }>;
};

type AuctionState = {
  id: string;
  startPriceCents: number;
  currentBidCents: number | null;
  bidIncrementCents: number;
  buyNowPriceCents: number | null;
  listing: { id: string; title: string };
  highBidder?: { id: string; displayName: string } | null;
};

export function LiveRoomClient({ show: initialShow }: { show: Show }) {
  const { user, api } = useAuth();
  const [show, setShow] = useState(initialShow);
  const [auction, setAuction] = useState<AuctionState | null>(null);
  const [messages, setMessages] = useState<Array<{ body: string; user: { displayName: string } }>>(
    [],
  );
  const [chatInput, setChatInput] = useState('');
  const [checkoutOrderId, setCheckoutOrderId] = useState<string | null>(null);
  const [checkoutDevMode, setCheckoutDevMode] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    api
      .get<AuctionState | null>(`/live/shows/${show.id}/auction`)
      .then((activeAuction) => setAuction(activeAuction))
      .catch(() => setAuction(null));
  }, [api, show.id]);

  useEffect(() => {
    if (!user) return;
    api
      .get<{ hlsUrl?: string }>(`/live/shows/${show.id}/viewer-token`)
      .then(async (tokens) => {
        if (tokens.hlsUrl && videoRef.current) {
          const Hls = (await import('hls.js')).default;
          if (Hls.isSupported()) {
            const hls = new Hls();
            hls.loadSource(tokens.hlsUrl);
            hls.attachMedia(videoRef.current);
          } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
            videoRef.current.src = tokens.hlsUrl;
          }
        }
      })
      .catch(() => undefined);
  }, [api, show.id, user]);

  useEffect(() => {
    if (!user) return;
    const conn = connectLiveSocket({
      showId: show.id,
      userId: user.id,
      onMessage: (data) => {
        const msg = data as { type?: string; payload?: unknown };
        if (msg.type === 'chat_message') {
          setMessages((prev) => [...prev, msg.payload as (typeof messages)[0]]);
        }
        if (msg.type === 'chat_history') {
          setMessages(msg.payload as typeof messages);
        }
        if (msg.type === 'product_pinned' || msg.type === 'viewer_count') {
          void api.get<Show>(`/live/shows/${show.id}`).then(setShow);
        }
        if (
          msg.type === 'bid_placed' ||
          msg.type === 'auction_started' ||
          msg.type === 'auction_buy_now' ||
          msg.type === 'auction_sold' ||
          msg.type === 'auction_closed'
        ) {
          const payload = msg.payload as { auction?: AuctionState | null };
          if (payload?.auction) {
            setAuction(payload.auction);
          } else {
            void api.get<AuctionState | null>(`/live/shows/${show.id}/auction`).then(setAuction);
          }
        }
      },
    });
    return () => conn.close();
  }, [api, show.id, user]);

  const sendChat = () => {
    if (!user) return;
    connectLiveSocket({
      showId: show.id,
      userId: user.id,
      onMessage: () => undefined,
    }).sendChat(chatInput);
    setChatInput('');
  };

  return (
    <Container>
      <h1>
        {show.title} {show.status === 'live' ? <Badge variant="live">LIVE</Badge> : null}
      </h1>
      <p>{show.viewerCount} watching</p>

      <LiveVideo ref={videoRef} controls playsInline />

      <LiveRoomLayout
        main={
          <>
            <LiveAuctionPanel showId={show.id} auction={auction} onAuctionChange={setAuction} />
            <h2>Pinned products</h2>
            <GridListings>
              {show.pinnedProducts.map((p) => (
                <Card key={p.listing.id} title={p.listing.title}>
                  <ListingBuyButton
                    listingId={p.listing.id}
                    title={p.listing.title}
                    priceCents={p.listing.priceCents}
                    liveShowId={show.id}
                  />
                </Card>
              ))}
            </GridListings>
            <CheckoutPanel
              clientSecret={checkoutOrderId}
              orderId={checkoutOrderId}
              devMode={checkoutDevMode}
              onComplete={() => {
                setCheckoutOrderId(null);
                setCheckoutDevMode(false);
              }}
              onDevConfirm={async () => {
                if (!checkoutOrderId) return;
                await api.post('/checkout/dev-confirm', { orderId: checkoutOrderId });
              }}
            />
          </>
        }
        sidebar={
          user ? (
            <ChatPanel
              messages={messages}
              chatInput={chatInput}
              onChatInputChange={setChatInput}
              onSend={sendChat}
            />
          ) : (
            <ChatPanel
              messages={messages}
              chatInput=""
              onChatInputChange={() => undefined}
              onSend={() => undefined}
              readOnly
            />
          )
        }
      />
    </Container>
  );
}

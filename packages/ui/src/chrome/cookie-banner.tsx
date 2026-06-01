'use client';

import { useEffect, useState } from 'react';
import { Button } from '../button';
import { cn } from '../lib/utils';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('plantstreet_cookie_consent')) {
      setVisible(true);
    }
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border border-border/60 bg-card/95 p-5 shadow-lift backdrop-blur-md sm:flex-row sm:items-center sm:justify-between',
      )}
      role="dialog"
      aria-label="Cookie consent"
    >
      <p className="text-sm leading-relaxed text-muted-foreground">
        We use essential cookies for authentication and analytics under GDPR. See our{' '}
        <a
          href="/legal/privacy"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Privacy Policy
        </a>
        .
      </p>
      <Button
        className="shrink-0"
        onClick={() => {
          localStorage.setItem('plantstreet_cookie_consent', 'true');
          setVisible(false);
        }}
      >
        Accept
      </Button>
    </div>
  );
}

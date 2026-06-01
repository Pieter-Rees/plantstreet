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
        'fixed bottom-0 left-0 right-0 z-50 flex flex-col gap-3 border-t bg-card p-4 shadow-lg sm:flex-row sm:items-center sm:justify-between',
      )}
      role="dialog"
      aria-label="Cookie consent"
    >
      <p className="text-sm text-muted-foreground">
        We use essential cookies for authentication and analytics under GDPR. See our{' '}
        <a href="/legal/privacy" className="text-primary underline-offset-4 hover:underline">
          Privacy Policy
        </a>
        .
      </p>
      <Button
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

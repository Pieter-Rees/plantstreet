import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import { AuthProvider } from '@/lib/auth';
import { WebChrome } from '@/components/web-chrome';
import '@plantstreet/ui/globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Plantstreet — Live shopping for Europe',
  description: 'European live-shopping marketplace for rare plants and collectibles.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="min-h-screen">
        <AuthProvider>
          <WebChrome>{children}</WebChrome>
        </AuthProvider>
      </body>
    </html>
  );
}

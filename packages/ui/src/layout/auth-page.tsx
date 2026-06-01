import type { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { AppBrand } from '../chrome/app-brand';
import { Container } from './container';
import { PageTitle } from './page-title';

export type AuthPageProps = {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  brandSubtitle?: string;
  showBrand?: boolean;
};

export function AuthPage({
  title,
  children,
  footer,
  className,
  brandSubtitle,
  showBrand = false,
}: AuthPageProps) {
  return (
    <Container size="narrow" className={cn('mt-12 space-y-6 md:mt-16', className)}>
      {showBrand ? <AppBrand subtitle={brandSubtitle} /> : null}
      <PageTitle className="text-2xl md:text-3xl">{title}</PageTitle>
      <div className="space-y-4">{children}</div>
      {footer}
    </Container>
  );
}

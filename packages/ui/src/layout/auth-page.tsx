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
    <Container size="narrow" className={cn('mt-10 md:mt-16', className)}>
      <div className="surface-card space-y-6 p-8 shadow-card md:p-10">
        {showBrand ? (
          <div className="flex justify-center pb-2">
            <AppBrand subtitle={brandSubtitle} />
          </div>
        ) : null}
        <PageTitle className="text-center text-2xl md:text-3xl">{title}</PageTitle>
        <div className="space-y-4">{children}</div>
        {footer ? (
          <div className="border-t border-border/60 pt-4 text-center text-sm text-muted-foreground">
            {footer}
          </div>
        ) : null}
      </div>
    </Container>
  );
}

import type { ComponentProps, ReactNode } from 'react';
import {
  Card as ShadcnCard,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './components/ui/card';
import { cn } from './lib/utils';

export type CardProps = ComponentProps<typeof ShadcnCard> & {
  title?: string;
  description?: string;
  children: ReactNode;
};

export function Card({ title, description, children, className, ...props }: CardProps) {
  if (!title && !description) {
    return (
      <ShadcnCard className={cn('p-6', className)} {...props}>
        {children}
      </ShadcnCard>
    );
  }

  return (
    <ShadcnCard className={className} {...props}>
      <CardHeader>
        {title ? <CardTitle>{title}</CardTitle> : null}
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </ShadcnCard>
  );
}

export {
  Card as CardPrimitive,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './components/ui/card';

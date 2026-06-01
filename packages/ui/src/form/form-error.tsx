import type { ReactNode } from 'react';

export type FormErrorProps = {
  children?: ReactNode;
};

export function FormError({ children }: FormErrorProps) {
  if (!children) {
    return null;
  }

  return <p className="text-sm text-destructive">{children}</p>;
}

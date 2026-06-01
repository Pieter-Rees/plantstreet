import type { ComponentProps } from 'react';
import { Input as ShadcnInput } from './components/ui/input';
import { Label } from './components/ui/label';
import { cn } from './lib/utils';

export type InputProps = ComponentProps<typeof ShadcnInput> & {
  label?: string;
  error?: string;
};

export function Input({ label, error, className, id, ...props }: InputProps) {
  const inputId = id ?? props.name;

  if (!label && !error) {
    return <ShadcnInput id={inputId} className={className} {...props} />;
  }

  return (
    <div className={cn('grid w-full gap-1.5', className)}>
      {label ? (
        <Label htmlFor={inputId} className={error ? 'text-destructive' : undefined}>
          {label}
        </Label>
      ) : null}
      <ShadcnInput id={inputId} aria-invalid={!!error} {...props} />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

export { Input as InputPrimitive } from './components/ui/input';

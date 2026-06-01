/** Shared brand tokens — keep in sync with packages/ui/src/styles/globals.css */
export const brandTheme = {
  colors: {
    background: '#faf7f2',
    foreground: '#211f1c',
    card: '#ffffff',
    primary: '#2e5e3e',
    primaryForeground: '#faf8f5',
    secondary: '#e8f0ea',
    secondaryForeground: '#234a32',
    muted: '#f0ebe3',
    mutedForeground: '#736d65',
    accent: '#e3eee6',
    border: '#e3ddd4',
    destructive: '#e63946',
    live: '#eb5a2e',
    highlight: '#c4694a',
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
  },
} as const;

export type BrandTheme = typeof brandTheme;

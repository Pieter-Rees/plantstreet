/** Shared brand tokens — keep in sync with packages/ui/src/styles/globals.css */
export const brandTheme = {
  colors: {
    background: '#f7f4ef',
    foreground: '#1a1a1a',
    card: '#ffffff',
    primary: '#1a5c42',
    primaryForeground: '#ffffff',
    secondary: '#e8f0ec',
    secondaryForeground: '#164a35',
    muted: '#ebe6de',
    mutedForeground: '#6b6b6b',
    accent: '#e3eee8',
    border: '#e5e0d8',
    destructive: '#e63946',
    live: '#e63946',
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
  },
} as const;

export type BrandTheme = typeof brandTheme;

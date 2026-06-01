export { brandTheme } from '@plantstreet/shared';
export type { BrandTheme } from '@plantstreet/shared';

import { brandTheme } from '@plantstreet/shared';
import { StyleSheet } from 'react-native';

export const sharedMobileStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: brandTheme.colors.background,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: brandTheme.colors.primary,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 16,
    color: brandTheme.colors.mutedForeground,
  },
  section: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 8,
    color: brandTheme.colors.foreground,
  },
  button: {
    backgroundColor: brandTheme.colors.primary,
    padding: 14,
    borderRadius: brandTheme.radius.md,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: brandTheme.colors.card,
    borderWidth: 1,
    borderColor: brandTheme.colors.primary,
  },
  buttonText: {
    color: brandTheme.colors.primaryForeground,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: brandTheme.colors.primary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: brandTheme.colors.card,
    padding: 16,
    borderRadius: brandTheme.radius.md,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: brandTheme.colors.border,
  },
  cardTitle: {
    fontWeight: '600',
    marginBottom: 4,
    color: brandTheme.colors.foreground,
  },
  live: {
    color: brandTheme.colors.live,
    fontWeight: '700',
    marginTop: 4,
  },
});

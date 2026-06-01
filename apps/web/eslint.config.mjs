import { nextConfig } from '@plantstreet/eslint-config/next';

export default [
  ...nextConfig,
  {
    ignores: ['next-env.d.ts', '.next/**'],
  },
];

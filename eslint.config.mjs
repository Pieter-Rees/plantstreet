import { baseConfig } from '@plantstreet/eslint-config/base';

/** Root: lint shared tooling only; apps have their own eslint.config.mjs */
export default [
  ...baseConfig,
  {
    ignores: ['apps/**', 'packages/ui/**', 'packages/shared/**'],
  },
];

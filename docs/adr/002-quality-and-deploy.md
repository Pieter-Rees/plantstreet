# ADR 002: Quality tooling and deployment

## Status

Accepted

## Decision

- **ESLint 9** flat config in `@plantstreet/eslint-config` (base / nest / next)
- **Prettier** at repo root with `format:check` in CI
- **TypeScript** shared bases in `@plantstreet/typescript-config`
- **Tests:**
  - API: Jest unit specs + Supertest e2e (`/health`, `/health/ready`, compliance); **≥90% line/statement coverage** enforced in `jest.config.cjs`
  - `@plantstreet/shared`: Vitest (Zod schemas, constants, `ApiClient`, types) — **≥90% coverage**
  - `@plantstreet/ui`: Vitest + Testing Library (Button, Badge, Card, Input, `cn()`) — **≥90% line coverage**
  - `web` / `seller`: Vitest + jsdom (layout, cookie banner, realtime client) — **≥90% on tested modules**
  - `mobile`: Vitest for `src/lib/api.ts` token helpers
- **Coverage:** `pnpm test` runs Vitest/Jest with `--coverage` and fails below package thresholds
- **CI:** `pnpm verify` (format → lint → typecheck → test → build) with Postgres + Redis; `prisma migrate deploy` for schema parity with production
- **Deploy:** multi-stage Dockerfiles, `docker-compose.prod.yml` (migrate job + healthchecks), GHCR workflow on version tags
- **Health:** `GET /health` (liveness), `GET /health/ready` (Postgres + Redis)

## Consequences

- Run `pnpm verify` before opening PRs
- Production Next apps use `output: 'standalone'` for Docker
- First deploy and upgrades run `docker compose … run --rm migrate` before `up -d`
- See [docs/operations/production.md](../operations/production.md) for the full runbook

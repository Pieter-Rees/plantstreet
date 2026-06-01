# Local development

## Requirements

- Node.js 20+ (CI uses 22)
- pnpm 10 (`corepack enable`)
- Docker (Postgres, Redis, LiveKit)

## Setup

```bash
git clone <repo>
cd plantstreet
cp .env.example .env   # created automatically on first `pnpm dev`
pnpm install
pnpm dev               # infra + DB + API + web + seller
```

### Dev commands

| Command               | Starts                                                                          |
| --------------------- | ------------------------------------------------------------------------------- |
| **`pnpm dev`**        | Docker (Postgres, Redis, LiveKit) + migrate/seed + API + buyer web + seller hub |
| `pnpm dev:all`        | Same as `dev`, plus Expo mobile                                                 |
| `pnpm dev:web`        | Infra + DB + API + buyer web                                                    |
| `pnpm dev:seller`     | Infra + DB + API + seller hub                                                   |
| `pnpm dev:api`        | Infra + DB + API only                                                           |
| `pnpm dev:mobile`     | Infra + DB + API + Expo                                                         |
| `pnpm dev:infra`      | Docker services only                                                            |
| `pnpm dev:infra:down` | Stop Docker services                                                            |
| `pnpm dev:db`         | `generate` + `migrate deploy` + `seed` only                                     |

Flags (append to any `dev:*` command that runs apps):

- `--skip-db` — skip migrate/seed
- `--no-infra` — skip `docker compose up` (use when infra is already running)

Example: `pnpm dev:web --skip-db --no-infra`

Postgres runs on **host port 5433** by default (avoids conflicts with a local Postgres on 5432). Set `POSTGRES_PORT` and `DATABASE_URL` in `.env` if you change it.

### Manual setup (alternative)

```bash
docker compose -f infra/docker-compose.yml up -d
pnpm db:generate && pnpm db:migrate:deploy && pnpm db:seed
pnpm dev:web --skip-db --no-infra
```

### URLs

| Surface    | URL                   |
| ---------- | --------------------- |
| Buyer web  | http://localhost:3000 |
| Seller hub | http://localhost:3002 |
| API        | http://localhost:3001 |
| Expo       | http://localhost:8081 |

Seed admin: `admin@plantstreet.eu` / `admin123!` (change after first login in non-local envs).

## Quality gate

Before opening a PR, run:

```bash
pnpm verify
```

This runs, in order: Prettier check → ESLint → TypeScript → tests → production builds.

### Tests by package

```bash
pnpm --filter @plantstreet/api test:unit
pnpm --filter @plantstreet/api test:e2e
pnpm --filter @plantstreet/shared test
pnpm --filter @plantstreet/ui test
pnpm --filter @plantstreet/web test
pnpm --filter @plantstreet/seller test
```

## Database

| Command                  | Purpose                                          |
| ------------------------ | ------------------------------------------------ |
| `pnpm db:generate`       | Regenerate Prisma client                         |
| `pnpm db:migrate`        | Create/apply dev migrations                      |
| `pnpm db:migrate:deploy` | Apply migrations (CI/production)                 |
| `pnpm db:push`           | Push schema without migration files (local only) |
| `pnpm db:seed`           | Seed reference data                              |

Production uses `db:migrate:deploy` only — see [production.md](./operations/production.md).

## Package layout

| Path              | Description                                 |
| ----------------- | ------------------------------------------- |
| `apps/api`        | NestJS REST + WebSocket API                 |
| `apps/web`        | Next.js buyer app                           |
| `apps/seller`     | Next.js seller hub                          |
| `apps/mobile`     | Expo buyer app                              |
| `packages/shared` | Zod schemas, API client                     |
| `packages/ui`     | shadcn/ui + Tailwind design system          |
| `infra/`          | Docker Compose, Dockerfiles, LiveKit config |

## Troubleshooting

**`pnpm install` skips native builds** — `.npmrc` lists `onlyBuiltDependencies`; approve if prompted: `pnpm approve-builds`.

**Prisma client out of date** — run `pnpm db:generate` after pulling schema changes.

**LiveKit connection failed** — ensure `infra/docker-compose.yml` LiveKit service is up and keys match `.env`.

**Postgres auth failed on port 5432** — another Postgres may be bound to 5432. Plantstreet defaults to **5433** (`POSTGRES_PORT` in `.env`). Run `pnpm dev:infra` to recreate the container after changing the port.

**API fails with `Cannot find module dist/main` on first run** — run `pnpm --filter @plantstreet/api build` once, or restart `pnpm dev:api` (incremental build cache was stale).

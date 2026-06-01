# Plantstreet

European live-shopping marketplace for rare plants and collectibles (Palmstreet-style, EU-first).

## Documentation

| Doc                                                              | Description                                   |
| ---------------------------------------------------------------- | --------------------------------------------- |
| [Local development](docs/development.md)                         | Setup, scripts, troubleshooting               |
| [Production deployment](docs/operations/production.md)           | Docker Compose, GHCR, upgrades, health checks |
| [EU beta launch checklist](docs/compliance/beta-launch-eu.md)    | Legal, payments, trust & safety               |
| [ADR 001 — stack](docs/adr/001-monorepo-stack.md)                | Monorepo and technology choices               |
| [ADR 002 — quality & deploy](docs/adr/002-quality-and-deploy.md) | CI, tests, Docker                             |
| [SECURITY.md](SECURITY.md)                                       | Vulnerability reporting and hardening         |

## Stack

| Layer      | Technology                                    |
| ---------- | --------------------------------------------- |
| Monorepo   | Turborepo, pnpm workspaces                    |
| API        | NestJS, Prisma, PostgreSQL, Redis, WebSockets |
| Live video | LiveKit                                       |
| Payments   | Stripe Connect (EUR)                          |
| Web        | Next.js 15 (buyer + seller hub), shadcn/ui    |
| Mobile     | Expo (React Native)                           |

## Quick start

```bash
cp .env.example .env   # optional — `pnpm dev` creates it if missing
pnpm install
pnpm dev               # Docker + DB + API + web + seller
```

| Command                                                  | What runs                     |
| -------------------------------------------------------- | ----------------------------- |
| **`pnpm dev`**                                           | Full web stack (default)      |
| `pnpm dev:all`                                           | Web stack + Expo mobile       |
| `pnpm dev:web` / `dev:seller` / `dev:api` / `dev:mobile` | Subsets                       |
| `pnpm dev:infra`                                         | Postgres, Redis, LiveKit only |

See [Local development](docs/development.md) for flags and troubleshooting.

| App           | URL                   |
| ------------- | --------------------- |
| Buyer web     | http://localhost:3000 |
| Seller hub    | http://localhost:3002 |
| API           | http://localhost:3001 |
| Mobile (Expo) | http://localhost:8081 |

## Quality gates

| Command             | What it runs                                 |
| ------------------- | -------------------------------------------- |
| `pnpm lint`         | ESLint 9 across all packages                 |
| `pnpm typecheck`    | `tsc --noEmit` per package                   |
| `pnpm test`         | Jest (API), Vitest (shared, ui, web, seller) |
| `pnpm format:check` | Prettier (CI)                                |
| `pnpm build`        | Production builds via Turborepo              |
| **`pnpm verify`**   | **format → lint → typecheck → test → build** |

```bash
pnpm verify
```

### Test coverage (summary)

| Package | Tests            | Coverage gate                   |
| ------- | ---------------- | ------------------------------- |
| API     | 135 unit + 3 e2e | ≥90% lines/statements/functions |
| shared  | 25               | ≥90%                            |
| ui      | 14               | ≥90% lines                      |
| web     | 6                | ≥90% on `lib/` + `components/`  |
| seller  | 1                | ≥90% on `components/`           |
| mobile  | 3                | ≥90% on `src/lib/`              |

```bash
pnpm test          # all packages with coverage thresholds
pnpm verify        # includes tests in full pipeline
```

## Production

```bash
cp .env.production.example .env
# fill secrets — see docs/operations/production.md
docker compose -f infra/docker-compose.prod.yml build
docker compose -f infra/docker-compose.prod.yml run --rm migrate
docker compose -f infra/docker-compose.prod.yml up -d
```

API readiness: `GET /health/ready` (database + Redis).

### CI / CD

- **CI** (`.github/workflows/ci.yml`) — every PR and push to `main`
- **Deploy** (`.github/workflows/deploy.yml`) — GHCR images on `v*.*.*` tags or manual dispatch

Images: `ghcr.io/<owner>/plantstreet-api`, `-web`, `-seller`

## License

Private / proprietary unless otherwise noted in the repository.

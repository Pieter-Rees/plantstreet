# Production deployment

This guide covers running Plantstreet on a single VPS or bare-metal host with Docker Compose. For Kubernetes or managed PaaS, reuse the same container images and environment variables.

## Prerequisites

- Docker Engine 24+ and Compose v2
- Domain names and TLS termination (Caddy, nginx, or cloud load balancer)
- Managed or self-hosted **LiveKit** (not included in `docker-compose.prod.yml`)
- Stripe Connect (live keys) and webhook endpoint pointing at `https://api.<domain>/stripe/webhook`
- PostgreSQL backups scheduled on the host or provider

## Environment

1. Copy the template:

   ```bash
   cp .env.production.example .env
   ```

2. Set every value marked required in `.env.production.example`. Minimum:

   | Variable                                   | Notes                                          |
   | ------------------------------------------ | ---------------------------------------------- |
   | `POSTGRES_PASSWORD`                        | Strong random value                            |
   | `JWT_SECRET`                               | ≥ 32 random characters                         |
   | `CORS_ORIGINS`                             | Comma-separated buyer + seller origins (HTTPS) |
   | `LIVEKIT_*`                                | Production LiveKit cluster                     |
   | `STRIPE_*`                                 | Live secret + webhook signing secret           |
   | `NEXT_PUBLIC_*`                            | Public API/WS URLs and Stripe publishable key  |
   | `API_IMAGE` / `WEB_IMAGE` / `SELLER_IMAGE` | GHCR tags after CI deploy                      |

3. Never commit `.env` or secrets to git.

## First deploy

```bash
# Build images locally (or pull from GHCR after tagging a release)
docker compose -f infra/docker-compose.prod.yml build

# Apply Prisma migrations (once per schema change)
docker compose -f infra/docker-compose.prod.yml run --rm migrate

# Start stack
docker compose -f infra/docker-compose.prod.yml up -d
```

Optional seed (staging only):

```bash
docker compose -f infra/docker-compose.prod.yml run --rm \
  -e DATABASE_URL="postgresql://..." \
  api node -e "require('child_process').execSync('pnpm db:seed',{stdio:'inherit'})"
```

Prefer running seed from a developer machine against staging, not production.

## Health checks

| Endpoint            | Use                                    |
| ------------------- | -------------------------------------- |
| `GET /health`       | Liveness — API process is up           |
| `GET /health/ready` | Readiness — Postgres + Redis reachable |

Configure your reverse proxy and orchestrator to use `/health/ready` for the API upstream.

## Upgrades

```bash
git pull
docker compose -f infra/docker-compose.prod.yml build   # or pull new GHCR tags
docker compose -f infra/docker-compose.prod.yml run --rm migrate
docker compose -f infra/docker-compose.prod.yml up -d
```

## GitHub Actions

| Workflow     | Trigger                | Purpose                                 |
| ------------ | ---------------------- | --------------------------------------- |
| `ci.yml`     | PR / push to `main`    | `pnpm verify` + Docker build smoke test |
| `deploy.yml` | Tag `v*.*.*` or manual | Push images to GHCR                     |

### GHCR image names

After deploy, set in `.env`:

```env
API_IMAGE=ghcr.io/<org>/plantstreet-api:v1.0.0
WEB_IMAGE=ghcr.io/<org>/plantstreet-web:v1.0.0
SELLER_IMAGE=ghcr.io/<org>/plantstreet-seller:v1.0.0
```

Configure GitHub **Environments** (`staging`, `production`) with secrets listed in `.github/workflows/deploy.yml`.

## Reverse proxy (example)

Terminate TLS at Caddy/nginx and route:

| Host                    | Upstream                                               |
| ----------------------- | ------------------------------------------------------ |
| `plantstreet.eu`        | `web:3000`                                             |
| `seller.plantstreet.eu` | `seller:3002`                                          |
| `api.plantstreet.eu`    | `api:3001` (include WebSocket upgrade for `/realtime`) |

Stripe webhooks must reach the API over HTTPS without buffering the raw body.

## Monitoring & backups

- [ ] Postgres: daily logical backups (`pg_dump`) with retention policy
- [ ] Redis: persistence optional for Phase 1 chat; enable AOF if you rely on Redis for critical state
- [ ] Error tracking (e.g. Sentry) on API and Next.js apps
- [ ] Uptime checks on `/health/ready` and buyer home page

See also [EU beta launch checklist](../compliance/beta-launch-eu.md).

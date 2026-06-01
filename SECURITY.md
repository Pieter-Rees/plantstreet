# Security

## Reporting vulnerabilities

Please report security issues privately to the maintainers (do not open a public GitHub issue for exploitable bugs). Include steps to reproduce, impact, and affected versions.

## Production checklist

- Rotate `JWT_SECRET`, database passwords, and Stripe/LiveKit keys on a schedule
- Use HTTPS everywhere; set `CORS_ORIGINS` to exact production origins only
- Run the API as a non-root user (default in `Dockerfile.api`)
- Apply database migrations with `pnpm db:migrate:deploy` — never expose Prisma Studio on production hosts
- Configure Stripe webhook signing secret and verify signatures (enabled in API)
- Keep dependencies updated; CI runs `pnpm verify` on every change to `main`

## Secrets in the repository

Do not commit `.env`, API keys, or `*.pem` files. `.env.example` and `.env.production.example` contain placeholders only.

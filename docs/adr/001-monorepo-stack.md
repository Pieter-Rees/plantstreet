# ADR 001: Monorepo stack

## Status

Accepted

## Context

Plantstreet targets EU live commerce with mobile, buyer web, seller hub, and a marketplace API.

## Decision

- Turborepo + pnpm workspaces
- NestJS + Prisma for domain logic
- LiveKit for live video
- Stripe Connect for EUR payouts

## Consequences

- Shared Zod schemas in `@plantstreet/shared`
- Single CI pipeline builds all packages

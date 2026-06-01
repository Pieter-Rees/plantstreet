# EU beta launch checklist (Plantstreet)

## Legal & GDPR

- [ ] Privacy policy published (`/legal/privacy`)
- [ ] Terms of service published (`/legal/terms`)
- [ ] Seller agreement published (API: `/compliance/legal/seller-agreement`)
- [ ] Cookie consent banner on buyer web
- [ ] GDPR export endpoint tested (`POST /compliance/gdpr/export`)
- [ ] GDPR delete endpoint tested (`POST /compliance/gdpr/delete`)
- [ ] DPAs signed with Stripe, LiveKit, hosting provider

## Payments & tax

- [ ] Stripe Connect Express enabled for target EU countries (NL first)
- [ ] EUR as settlement currency
- [ ] VAT display strategy confirmed with tax advisor
- [ ] PSD2 / SCA flows verified in test mode

## Trust & safety

- [ ] Report flow (`POST /compliance/reports`)
- [ ] Admin moderation for listings/users (`/admin/*`)
- [ ] Seller application approval workflow
- [ ] CITES / protected species disclaimer in seller onboarding

## Operations

- [ ] Production deploy runbook followed ([operations/production.md](../operations/production.md))
- [ ] `GET /health/ready` monitored on API
- [ ] Database migrations applied (`pnpm db:migrate:deploy` / compose `migrate` service)
- [ ] Support email configured
- [ ] Error monitoring (Sentry) connected
- [ ] Load test: 500 concurrent viewers per live show
- [ ] Backup strategy for PostgreSQL

## Launch market

- [ ] Primary locale: Netherlands (EN + NL copy in product, not translation files)
- [ ] Shipping zones configured for EU27 in seller settings

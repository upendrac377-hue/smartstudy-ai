# Production Runbook

This project is production-oriented after the checks below pass. Treat this file as the deploy gate.

## Required Before First Deploy

- Store secrets in your platform secret manager, not in git or images.
- Use unique 64+ character values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
- Set `NODE_ENV=production`.
- Set `WEB_ORIGIN` to the exact public web origin.
- Set `NEXT_PUBLIC_API_URL` to the exact public API origin before building the web image.
- Use managed PostgreSQL with `pgvector` enabled, or the `pgvector/pgvector:pg16` image.
- Use managed Redis or a Redis instance with persistence and authentication.
- Run `pnpm db:deploy` during release before starting the API.
- Configure automated PostgreSQL backups and restore testing.
- Put TLS, request logging, and rate-limit friendly reverse proxying in front of web/API.
- Set `TRUST_PROXY=true` only when the API runs behind a trusted proxy or load balancer.

## Verification Gate

```bash
pnpm install --frozen-lockfile
pnpm db:generate
pnpm verify
```

The CI workflow runs lint, typecheck, tests, production builds, audit, and Docker image builds.

## Docker Compose Production Smoke Test

Create a production env file from `.env.production.example`, then adapt the hostnames for compose:

```env
POSTGRES_USER=smartstudy
POSTGRES_PASSWORD=replace-with-strong-password
POSTGRES_DB=smartstudy
DATABASE_URL=postgresql://smartstudy:replace-with-strong-password@postgres:5432/smartstudy?schema=public
REDIS_PASSWORD=replace-with-strong-redis-password
REDIS_URL=redis://:replace-with-strong-redis-password@redis:6379
NEXT_PUBLIC_API_URL=http://localhost:4000
WEB_ORIGIN=http://localhost:3000
AI_PROVIDER=mock
```

Then run:

```bash
docker compose --env-file .env.production.local -f docker-compose.prod.yml up --build
```

Health endpoints:

- `GET /health/live` checks the API process.
- `GET /health/ready` checks PostgreSQL and Redis.

## Remaining Platform Responsibilities

- Add centralized logs and alerts for API 5xx, queue failures, high latency, and disk usage.
- Use object storage for uploads when running more than one API instance.
- Rotate JWT secrets with a planned user re-login window.
- Add end-to-end tests for login, upload, quiz generation, and AI chat before high-risk releases.

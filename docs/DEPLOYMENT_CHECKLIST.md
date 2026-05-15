# Deployment Checklist

Use this checklist for every production release.

## Before Deploy

- CI is green on the target commit.
- `pnpm verify` passes locally or in CI.
- Docker images build successfully.
- Database migration has been reviewed.
- `pnpm db:deploy` is included in the release process.
- Secrets are present in the platform secret manager.
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are unique.
- `NEXT_PUBLIC_API_URL` matches the deployed API origin.
- `WEB_ORIGIN` matches the deployed web origin.
- Backups are enabled and restore has been tested recently.

## Smoke Test

- `GET /health/live` returns `200`.
- `GET /health/ready` returns `200`.
- Register/login works.
- Uploading a TXT, PDF, or DOCX note works.
- A note reaches `READY`.
- Quiz generation works.
- AI tutor chat works.
- Logout revokes refresh tokens.

## Rollback

- Keep the previous image available.
- Do not roll back database migrations unless a tested down plan exists.
- Prefer forward-fix migrations for data shape issues.

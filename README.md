<<<<<<< HEAD
# SMSI Platform

SMSI Platform is a Next.js-based Information Security Management System (ISMS) platform focused on security awareness, compliance support, and auditability.

## Tech stack

- **Frontend/Backend**: Next.js (App Router), React, TypeScript
- **Database**: MySQL
- **Cache**: Redis (local, optional but enabled in Docker stack)

## Run with Docker (recommended)

### Prerequisites

- Docker Desktop (includes Docker Compose v2)

### 1) Create environment file

Create a `.env` file in the project root (this file is ignored by Git):

```env
MYSQL_ROOT_PASSWORD=replace-with-a-strong-password
JWT_SECRET=replace-with-a-strong-jwt-secret
```

Optional (only if you use email/push features locally):

```env
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
SMTP_SECURE=false

VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=
```

### 2) Start the full stack

```bash
docker compose up --build
```

Open:

- App: `http://localhost:3000`
- MySQL: `localhost:3306`
- Redis: `localhost:6379`

### Database initialization

On the **first** run, MySQL automatically executes the SQL migration scripts from `./scripts` (mounted into `/docker-entrypoint-initdb.d`).

If you need to re-run initialization from scratch:

```bash
docker compose down -v
docker compose up --build
```

## Repository structure

```
/
├── app/                 # Next.js App Router (UI + API routes)
├── components/          # UI components (shadcn/ui)
├── lib/                 # Core logic (auth, DB, security, email, etc.)
├── scripts/             # SQL migrations / initialization scripts
├── Dockerfile
└── docker-compose.yml
```

## Security best practices (for public GitHub)

- Never commit secrets:
  - `.env`, `.env.local`, `.env.production`, etc. must stay local.
  - Keep only `.env.example` public.
- Use strong secrets:
  - Set a strong `MYSQL_ROOT_PASSWORD`.
  - Set a strong `JWT_SECRET` (do not use the default).
- Production deployments:
  - Prefer a secrets manager (GitHub Actions secrets, Vault, cloud provider secrets).
  - Rotate secrets if they are ever exposed.
- Access control:
  - Use least privilege DB users in production (avoid using MySQL root).
=======
# smsi-platform
>>>>>>> b9e469bada3e4f1158be7cbfba4ec367e2bd157f

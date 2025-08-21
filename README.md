# SMSI Platform

[![CI](https://github.com/mohammedazzouzi0/smsi-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/mohammedazzouzi0/smsi-platform/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Application web basée sur Next.js pour la gestion et l'analyse de modules, quiz et certificats.

## Démarrage rapide

Prérequis: Node.js 20+, pnpm.

```bash
pnpm install
pnpm dev
```

Build et démarrage en production:

```bash
pnpm build
pnpm start
```

## Scripts

- `pnpm dev`: lance le serveur de développement
- `pnpm build`: construit l'application
- `pnpm start`: démarre l'app construite
- `pnpm lint`: exécute le linter Next.js

## Stack

- Next.js 15, React 19, TypeScript
- Tailwind CSS 4
- Radix UI, shadcn/ui components

## Environnements

Les variables `.env` sont ignorées par Git. Créez un fichier `.env.local` si nécessaire.

## Base de données (diagramme simplifié)

```mermaid
erDiagram
  users ||--o{ module_progress : has
  users ||--o{ quiz_results : has
  users ||--o{ audit_logs : has
  modules ||--o{ quiz_results : has
  modules ||--o{ module_progress : has
  module_progress ||--o| certificates : grants

  users {
    int id PK
    varchar email
    varchar name
    varchar password_hash
    boolean leaderboard_opt_in
    int xp
    int streak
  }
  modules {
    int id PK
    varchar title
    text description
    int duration_minutes
    enum difficulty_level
  }
  module_progress {
    int id PK
    int user_id FK -> users.id
    int module_id FK -> modules.id
    boolean completed
    boolean passed
    float score
    datetime completed_at
  }
  quiz_results {
    int id PK
    int user_id FK -> users.id
    int module_id FK -> modules.id
    float score
    json answers
    datetime created_at
  }
  certificates {
    int id PK
    int user_id FK -> users.id
    int module_id FK -> modules.id
    varchar certificate_code
    datetime created_at
  }
  audit_logs {
    int id PK
    int user_id FK -> users.id
    varchar action
    json meta
    datetime created_at
  }
```

Référence SQL: voir `scripts/01-create-database-schema.sql` et suivantes.

## Schéma d'API (extraits utiles)

Base URL: relative (Next.js App Router)

- Auth
  - POST `/api/auth/register`
    - body: `{ name, email, password }`
    - 201/200: `{ user, token? }`
  - POST `/api/auth/login`
    - body: `{ email, password }`
    - 200: `{ user, token? }` + cookie `auth-token`
  - POST `/api/auth/logout`
    - 200: `{ ok: true }`
  - POST `/api/auth/forgot-password` `{ email }`
  - POST `/api/auth/reset-password` `{ token, newPassword }`

- Modules
  - GET `/api/modules`
    - 200: `{ modules: Array<{ id, title, description, duration_minutes, difficulty_level, progress?: { completed, passed, score, completed_at } }>} `
  - GET `/api/modules/[id]`
    - 200: `{ module }`

- Quiz
  - POST `/api/quiz/submit`
    - body: `{ moduleId, answers: Array<{questionId, answer}> }`
    - 200: `{ score, passed, resultId }`
  - GET `/api/quiz/[moduleId]/results`
    - 200: `{ score, passed, details }`

- Certificats
  - GET `/api/certificates` → `{ certificates: [...] }`
  - GET `/api/certificates/[id]/download` → `application/pdf`

- Profil
  - GET `/api/profile`
  - PUT `/api/profile` `{ name?, phone?, leaderboard_opt_in? }`

- Leaderboard
  - GET `/api/leaderboard` → `{ entries: [{ user, scoreAvg, timeSpent, xp }...] }` (utilisateurs opt-in)

Exemple de réponse `/api/modules`:

```json
{
  "modules": [
    {
      "id": 1,
      "title": "Phishing Awareness",
      "description": "Recognize and avoid phishing attempts",
      "duration_minutes": 20,
      "difficulty_level": "beginner",
      "progress": {
        "completed": true,
        "passed": true,
        "score": 92.5,
        "completed_at": "2025-08-20T18:24:00.000Z"
      }
    }
  ]
}
```

## Installation & Setup

1) Prérequis
- Node 20+, pnpm
- MySQL (local ou hébergé)

2) Variables d'environnement (`.env.local`)

```bash
DATABASE_URL="mysql://user:pass@localhost:3306/smsi"
JWT_SECRET="change-me-in-prod"
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="apikey"
SMTP_PASS="supersecret"
# Optionnel: Upstash Redis pour rate limiting middleware
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""
```

3) Initialisation base de données

Exécuter dans l'ordre:

```sql
scripts/01-create-database-schema.sql
scripts/02-seed-initial-data.sql
scripts/03-password-reset.sql
scripts/04-email-verification.sql
scripts/05-profile.sql
scripts/06-gamification.sql
```

4) Installation & démarrage

```bash
pnpm install
pnpm dev
# build prod
pnpm build && pnpm start
```

## Démo

- Dashboard: progression globale, filtres modules, actions rapides
- Module: durée, difficulté, contenu, CTA
- Quiz: soumission et résultats
- Certificats: liste et téléchargement PDF

(Captures/GIF à ajouter)

## Contribution

Les PR sont les bienvenues. Merci d'ouvrir d'abord une issue pour les changements majeurs.

## Licence

MIT. Voir `LICENSE`.




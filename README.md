# Social Scheduler

SaaS de planification et publication automatisée de contenus sur les réseaux sociaux
(Instagram, Facebook, Snapchat — architecture prévue pour TikTok, LinkedIn, X,
Pinterest, Threads, YouTube Shorts).

Voir [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) pour le détail de l'architecture
et la roadmap par phases.

## Prérequis

- Node.js ≥ 20
- pnpm ≥ 10 (`corepack enable` recommandé)
- Docker (Postgres + Redis en local)

## Démarrage

```bash
pnpm install
cp .env.example .env   # renseigner les secrets locaux

docker compose -f docker/docker-compose.yml up -d
pnpm db:migrate
pnpm dev
```

- Frontend : http://localhost:3000
- API : http://localhost:3001/api

## Scripts

| Commande           | Description                                         |
| ------------------ | --------------------------------------------------- |
| `pnpm dev`         | Lance le frontend et l'API en parallèle (Turborepo) |
| `pnpm build`       | Build de production de tous les packages            |
| `pnpm lint`        | Lint de tout le monorepo                            |
| `pnpm test`        | Tests unitaires                                     |
| `pnpm --filter @app/api test:e2e` | Tests e2e de l'API (nécessite Postgres + Redis démarrés) |
| `pnpm db:generate` | Génère le client Prisma                             |
| `pnpm db:migrate`  | Applique les migrations en développement            |
| `pnpm db:studio`   | Ouvre Prisma Studio                                 |

## Structure

```
apps/web        Frontend Next.js
apps/api        Backend NestJS
packages/database  Schéma Prisma + client partagé
packages/types      Types/enums partagés
docker/              Services de développement (Postgres, Redis)
```

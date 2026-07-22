# Architecture

## Vue d'ensemble

Monorepo pnpm + Turborepo :

```
apps/web        Next.js 14 (App Router, TS) — frontend
apps/api        NestJS (TS) — backend
packages/database  Schéma Prisma + client partagé
packages/types      Enums / DTOs partagés front-back
docker/              Postgres + Redis pour le développement local
```

## Backend (NestJS)

Chaque module suit la même stratification :

- `*.controller.ts` — couche présentation (routes HTTP, DTOs validés via `class-validator`)
- `*.service.ts` — logique métier, règles d'autorisation par workspace
- `*.repository.ts` — accès aux données via Prisma (`PrismaService`)

`PrismaService` encapsule le client partagé de `@app/database` dans le cycle de vie
NestJS (`onModuleInit` / `onModuleDestroy`). L'authentification est un JWT access
token de courte durée + refresh token opaque stocké haché en base (table `Session`),
permettant la révocation.

Modules livrés en Phase 1 : `auth`, `users`, `workspaces`, `social-accounts`, `posts`,
`media`, `schedules`, `notifications`.

## Frontend (Next.js)

- `app/(dashboard)/...` — routes protégées, layout partagé avec sidebar + panneau
  de prévisualisation toujours visible.
- `components/ui` — primitives (style shadcn/ui) construites sur Radix + `class-variance-authority`.
- `components/layout` — Sidebar, Topbar, PreviewPanel.
- `features/*` — composants propres à une fonctionnalité (dashboard, à terme composer,
  calendar, media...).
- `store/` — état UI global (Zustand) : ex. plateforme actuellement prévisualisée.
- Thème clair/sombre via `next-themes`, variables CSS HSL (convention shadcn), Tailwind.

## Base de données (Prisma)

Entités : `User`, `Session`, `Workspace`, `WorkspaceMember`, `WorkspaceSettings`,
`SocialAccount`, `OAuthToken`, `Media`, `Tag`, `MediaTag`, `Post`, `PostMedia`,
`PostTag`, `PostTarget`, `Schedule`, `Notification`, `ActivityLog`.

Points clés :

- `PostTarget` : une ligne par compte social destinataire d'un post → permet la
  publication multi-comptes/multi-réseaux avec un statut indépendant par cible.
- `Schedule` : 1-1 avec `Post`, porte la récurrence (`RecurrenceFrequency` + règle libre).
- Les brouillons ne sont pas une entité séparée : un `Post` avec `status = DRAFT`.

## Roadmap

| Phase    | Contenu                                                                       |
| -------- | ----------------------------------------------------------------------------- |
| 1 (fait) | Monorepo, schéma Prisma complet, squelette NestJS, shell frontend premium     |
| 2 (fait) | Auth frontend (login/register), gestion des workspaces et membres, dashboard branché sur l'API réelle |
| 3        | OAuth réel Instagram / Facebook / Snapchat, connexion multi-comptes           |
| 4        | Studio de création (éditeur + IA Gemini) relié au panneau de prévisualisation |
| 5        | Calendrier drag-and-drop, file d'attente, historique                          |
| 6        | Médiathèque (upload S3, compression, dossiers/tags/favoris)                   |
| 7        | Intégration Gemini AI (légendes, hashtags, réécriture, analyse média)         |
| 8        | Automatisations (récurrence avancée, duplication de campagnes)                |
| 9        | Durcissement sécurité, tests e2e, observabilité, performance                  |

## Limitation connue de cet environnement

Le bac à sable de développement bloque les téléchargements d'images Docker
(registre Docker Hub via CDN) — `docker/docker-compose.yml` n'a donc pas pu être
testé tel quel ici. En Phase 2, Postgres 16 et Redis installés nativement dans le
bac à sable ont servi à valider le flux complet en conditions réelles (inscription,
connexion, bootstrap de workspace, invitation de membre, déconnexion/reconnexion).
`docker-compose` reste la voie recommandée en local ; à confirmer en CI avec accès
réseau standard.

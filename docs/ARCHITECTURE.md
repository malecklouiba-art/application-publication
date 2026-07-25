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

| Phase    | Contenu                                                                                                |
| -------- | ------------------------------------------------------------------------------------------------------- |
| 1 (fait) | Monorepo, schéma Prisma complet, squelette NestJS, shell frontend premium                               |
| 2 (fait) | Auth frontend (login/register), gestion des workspaces et membres, dashboard branché sur l'API réelle   |
| 3 (fait) | OAuth réel Instagram / Facebook / Snapchat, connexion multi-comptes                                     |
| 4 (fait) | Studio de création (upload média, éditeur, IA Gemini) relié en temps réel au panneau de prévisualisation |
| 5 (fait) | Calendrier drag-and-drop, file d'attente (publication effective via BullMQ), historique                 |
| 6 (fait) | Médiathèque avancée (S3, compression, dossiers/tags/favoris — l'upload de base existe depuis la Phase 4) |
| 7 (fait) | Automatisations (récurrence avancée, duplication de campagnes)                                          |
| 8 (fait) | Durcissement sécurité, tests e2e, observabilité, performance                                            |

## Limitation connue de cet environnement

Le bac à sable de développement bloque les téléchargements d'images Docker
(registre Docker Hub via CDN) — `docker/docker-compose.yml` n'a donc pas pu être
testé tel quel ici. En Phase 2, Postgres 16 et Redis installés nativement dans le
bac à sable ont servi à valider le flux complet en conditions réelles (inscription,
connexion, bootstrap de workspace, invitation de membre, déconnexion/reconnexion).
`docker-compose` reste la voie recommandée en local ; à confirmer en CI avec accès
réseau standard.

## Phase 3 — OAuth réel : ce qu'il reste à faire côté compte

Le code d'intégration (Meta Graph API pour Facebook + Instagram, Snapchat Marketing
API OAuth2) est réel et complet — mais activer les connexions en conditions réelles
nécessite des identifiants que seul le titulaire du projet peut obtenir :

1. **Meta** : créer une app sur https://developers.facebook.com/apps, ajouter le
   produit "Facebook Login for Business", déclarer `META_REDIRECT_URI` (voir
   `.env.example`) dans les URI de redirection valides, puis remplir
   `META_CLIENT_ID` / `META_CLIENT_SECRET`. Une app en mode développement suffit pour
   tester avec les comptes ajoutés comme testeurs ; le mode production nécessite la
   revue des permissions `instagram_content_publish`, `pages_manage_posts`, etc. par
   Meta.
2. **Snapchat** : créer une app sur https://businesshelp.snapchat.com (Marketing
   API), déclarer `SNAPCHAT_REDIRECT_URI`, remplir `SNAPCHAT_CLIENT_ID` /
   `SNAPCHAT_CLIENT_SECRET`. Snapchat n'expose pas d'API publique de publication
   organique généralement disponible (contrairement à Meta) — la Phase 3 connecte
   le compte (organisation + ad account) ; la publication effective en Phase 4/5
   dépendra de l'obtention d'un accès partenaire Snap.
3. Définir `OAUTH_STATE_SECRET` et `TOKEN_ENCRYPTION_KEY` (n'importe quelle chaîne
   secrète suffisamment longue) — respectivement pour signer le paramètre `state`
   anti-CSRF et chiffrer les tokens stockés en base.

Sans ces identifiants, le bouton "Connecter" redirige bien vers le vrai écran
d'autorisation Meta/Snapchat (validé dans ce bac à sable), mais l'échange de code
échoue puisque l'app n'existe pas encore côté fournisseur.

## Phase 4 — Studio de création

- **Upload média** : `POST /api/media` (multipart) stocke sur disque local et sert
  via `/uploads` (voir `LocalMediaStorageDriver`). Interface `MediaStorageDriver`
  pensée pour qu'un driver S3 (Phase 6) se substitue sans toucher `MediaService`.
- **IA Gemini** : `POST /api/ai/generate` couvre les 9 actions du cahier des charges
  (légende, hashtags, réécriture, optimisation par réseau, idées, tons, version
  courte, analyse d'image). Le SDK `@google/genai` est chargé en `import()`
  dynamique (voir note ci-dessous) ; sans `GOOGLE_GEMINI_API_KEY`, l'API répond
  clairement 503 au lieu d'échouer silencieusement. Clé gratuite sur
  https://aistudio.google.com/apikey.
- **Panneau de prévisualisation temps réel** : sur la route `/composer`, il lit le
  store Zustand partagé `composer-draft-store` (légende, média, format) au lieu du
  mock statique — validé de bout en bout dans ce bac à sable (frappe → rendu
  Instagram instantané, upload → média affiché dans l'aperçu).
- **Publication "immédiate"** volontairement absente : sans moteur de file
  d'attente (BullMQ, prévu Phase 5), il n'y a rien de réel à déclencher. Le studio
  n'propose que Brouillon / Programmer, pas de faux bouton "Publier maintenant".

## Phase 5 — Publication réelle, calendrier, file d'attente, historique

- **File de publication (BullMQ)** : `PublishQueueService` planifie un job délayé
  par post (`jobId = postId`, idempotent — reprogrammer ou annuler retire l'ancien
  job avant d'en poser un nouveau). `PublishProcessor` (`WorkerHost`) déclenche la
  publication à l'heure prévue : chaque `PostTarget` PENDING est publié via
  `PublisherRegistry`, qui route vers le bon provider par plateforme.
- **Publication Meta réelle** : `MetaPublisher` appelle la Graph API v21.0 — pour
  Instagram, création d'un conteneur média (`/media`) puis publication
  (`/media_publish`) ; pour Facebook, `/photos` (média) ou `/feed` (texte seul).
  Chaque échec Graph API remonte le message d'erreur exact du fournisseur.
- **Snapchat non publié** : `SnapchatPublisher` échoue explicitement (pas de
  simulation) — Snapchat n'expose pas d'API de publication organique généralement
  disponible ; la connexion OAuth (Phase 3) reste utilisable pour le jour où un
  accès partenaire Snap serait obtenu.
- **Statut post + notification** : après tentative, `Post.status` passe à
  PUBLISHED (tout a réussi), FAILED (tout a échoué) ou reste PUBLISHED avec des
  cibles individuellement en erreur (succès partiel) ; une `Notification`
  (POST_PUBLISHED / POST_FAILED) est créée dans tous les cas.
- **Calendrier** (`/calendar`) : vues jour / semaine / mois (grille 6 semaines
  toujours alignée sur lundi), chips de publication glissables (`@dnd-kit/core`)
  — glisser une chip sur un autre jour appelle `PATCH /api/schedules/:postId`
  (conserve l'heure, change la date), double-clic ouvre le Studio de création en
  mode édition (`/composer?postId=...`).
- **File d'attente** (`/queue`) : posts groupés par statut (En cours / En attente /
  Erreur / Publié / Annulé), message d'erreur affiché directement sous la ligne
  pour les échecs.
- **Historique** (`/history`) : liste filtrable par réseau, statut, format et
  plage de dates — filtres appliqués côté API (`GET /api/posts` étendu avec
  `platform`, `from`, `to` en plus de `status`/`type` existants).
- **Édition d'un post existant** : le Studio de création détecte `?postId=` dans
  l'URL, charge le post via `usePost`, bascule le formulaire en mode PATCH au lieu
  de POST, et redirige vers `/calendar` après sauvegarde.
- Validé de bout en bout dans ce bac à sable avec Postgres + Redis natifs : création
  de posts programmés via l'API, glisser-déposer d'une chip persistant en base
  (vérifié par requête SQL directe), tentative de publication réelle échouant
  proprement (compte de test sans token OAuth) et remontant l'erreur jusqu'à
  l'interface (file d'attente et historique).

## Phase 6 — Médiathèque avancée

Le schéma Prisma (Phase 1) prévoyait déjà `Media.folder`/`isFavorite` et les
tables `Tag`/`MediaTag` — cette phase les branche entièrement, sans migration.

- **Tags** : nouveau `TagsModule` (CRUD réel — `GET/POST /api/tags`,
  `DELETE /api/tags/:id`), assignables sur un média via
  `PATCH /api/media/:id` (`tagIds`). `MediaRepository` aplatit la table de
  jointure Prisma (`{ mediaId, tagId, tag }[]`) en `Tag[]` avant de renvoyer
  la réponse, pour correspondre à `MediaAssetDto.tags` côté frontend.
- **Compression image** : `ImageProcessorService` (sharp) réduit toute image
  dépassant 2048px sur son plus grand côté et la ré-encode (JPEG qualité 82 ;
  PNG conservé en PNG pour les visuels avec transparence), plus une
  miniature WebP 480px pour la grille. Validé en conditions réelles dans ce
  bac à sable : une image de test 3000×2000/8,4 Mo devient 2048×1365/1,4 Mo
  avec sa miniature, cohérent avec le ratio d'origine.
- **Vidéo non compressée** : pas d'équivalent à sharp sans `ffmpeg`, que le
  proxy de ce bac à sable bloque au téléchargement (même limitation que
  Docker Hub). Les vidéos sont stockées telles quelles — documenté plutôt
  que simulé, comme la publication Snapchat en Phase 5.
- **Stockage S3** : `S3MediaStorageDriver` (`@aws-sdk/client-s3`) respecte la
  même interface `MediaStorageDriver` que le driver disque local. Sélectionné
  automatiquement dès que `S3_ACCESS_KEY_ID` est renseigné (voir
  `media.module.ts`) ; sans cela, le disque local reste le comportement par
  défaut inchangé depuis la Phase 4. Le téléchargement d'un serveur
  S3-compatible local (MinIO) est lui aussi bloqué par le proxy de ce bac à
  sable — ce driver est donc validé par tests unitaires (SDK AWS mocké,
  `s3-media-storage.driver.spec.ts`) plutôt qu'en intégration réelle contre
  un vrai bucket, à confirmer avec de vrais identifiants S3/R2/AWS.
- **Médiathèque** (`/media`) : dossiers (barre latérale, alimentée par
  `GET /api/media/folders`), recherche (nom de fichier / texte alternatif),
  filtre par favoris et par tag, favori en un clic depuis la grille, panneau
  de détail (texte alternatif, dossier, tags, suppression) dans une
  nouvelle brique `components/ui/dialog.tsx` (Radix Dialog, déjà une
  dépendance depuis la Phase 1 mais jamais encore montée en composant).
- Validé de bout en bout dans ce bac à sable avec Postgres + Redis natifs :
  upload d'une image surdimensionnée → compression + miniature réelles →
  édition texte alternatif/dossier → favori → création et assignation d'un
  tag → filtres dossier/tag/recherche/favoris → suppression, chaque étape
  vérifiée par capture d'écran et requête SQL directe.

## Phase 7 — Automatisations avancées

- **Récurrence** : `RecurrenceService` (colocalisé dans `PublishModule` plutôt
  que dans un module dédié — il dépend de `PublishQueueService`, et
  `PublishProcessor` dépend de lui pour enchaîner l'occurrence suivante ;
  un module séparé aurait créé un import circulaire entre modules sans
  bénéfice architectural réel). Après chaque tentative de publication d'un
  post récurrent (succès, échec ou succès partiel — un échec ponctuel ne doit
  pas arrêter une série saine), `PublishProcessor` appelle
  `recurrenceService.scheduleNext(post)` : celui-ci calcule la prochaine date
  via `nextOccurrenceDate` (pure, testée unitairement — quotidien/hebdo/mensuel
  avec clamp de fin de mois pour éviter qu'un 31 janvier ne saute à mars/
  intervalle personnalisé en jours), clone le post via Prisma directement
  (même approche que `PublishProcessor` lui-même, hors `PostsRepository` —
  contexte de job de fond de confiance, pas une requête HTTP) et le
  replanifie via `PublishQueueService`, jusqu'à `recurrenceEndsAt` s'il est
  défini.
- **UI de récurrence** (Studio de création, section "Programmation") :
  bascule "Répéter cette publication", sélecteur de fréquence, champ
  d'intervalle personnalisé (jours) et date de fin optionnelle — tout est
  stocké dans `composer-draft-store` et repris à l'édition (`loadFromPost`).
- **Duplication** : `POST /api/posts/:id/duplicate` clone légende, texte
  alternatif, lieu, premier commentaire, médias et cibles dans un nouveau
  post **brouillon** (aucune programmation ni récurrence reprise). Le
  frontend (`useDuplicatePost`) redirige immédiatement vers
  `/composer?postId=<nouveauId>` pour ajuster puis reprogrammer. Action
  accessible depuis un menu (icône ⋮) sur chaque ligne de la File d'attente
  et de l'Historique.
- Un indicateur (icône de répétition) marque les posts récurrents dans la
  File d'attente, l'Historique et le calendrier.
- Validé de bout en bout dans ce bac à sable avec Postgres + Redis natifs :
  création d'un post quotidien programmé dans quelques secondes → échec de
  publication (compte de test sans token OAuth, comportement attendu) →
  vérification que `RecurrenceService` a bien créé et programmé l'occurrence
  du lendemain (log + requête SQL) ; duplication d'un post via l'interface
  (menu ⋮ → Dupliquer) avec redirection réelle vers le composer ; création
  d'un post hebdomadaire avec date de fin via le formulaire, persistance
  vérifiée en base.

## Phase 8 — Durcissement sécurité, tests e2e, observabilité, performance

Un audit ciblé (agent d'exploration dédié) a précédé cette phase pour
identifier précisément ce qui manquait plutôt que de deviner — le résultat
le plus significatif a été une véritable vulnérabilité SSRF, corrigée
ci-dessous.

- **Rate limiting** : `@nestjs/throttler` en garde globale (100 req/min/IP
  par défaut) ; `/api/auth/login` et `/api/auth/register` resserrés à
  5/min/IP via `@Throttle()`, seuls endpoints réellement exposés au
  brute-force. Validé par un test e2e qui déclenche réellement un 429.
- **En-têtes de sécurité** : `helmet` (CSP désactivée volontairement — cette
  API sert des médias uploadés directement, pas de HTML à protéger d'un
  script injecté ; toutes les autres protections restent actives : HSTS,
  X-Frame-Options, nosniff, etc.).
- **Secrets validés au démarrage** : `validateEnv` (nouveau, câblé dans
  `ConfigModule.forRoot`) refuse de démarrer si `JWT_ACCESS_SECRET`,
  `JWT_REFRESH_SECRET`, `OAUTH_STATE_SECRET` ou `TOKEN_ENCRYPTION_KEY` sont
  absents, trop courts, ou encore à la valeur `change-me` de
  `.env.example` — avant cette phase, ces secrets tombaient silencieusement
  à une chaîne vide et l'application démarrait quand même.
- **Faille SSRF corrigée (module IA)** : `POST /api/ai/generate` (action
  `ANALYZE_MEDIA`) faisait un `fetch()` sur une URL entièrement fournie par
  le client, sans aucune vérification d'appartenance à un workspace —
  un utilisateur authentifié pouvait faire émettre à l'API des requêtes
  vers n'importe quelle adresse (y compris le réseau interne). Corrigé en
  remplaçant `mediaUrl` par `mediaId`, résolu côté serveur via
  `MediaRepository` et cadré par workspace ; `workspaceId` est désormais
  obligatoire sur ce endpoint (il ne l'était pas du tout).
- **Validation réelle du contenu des uploads** : `FileSignatureValidator`
  (package `file-type`, chargé en `import()` dynamique — même contournement
  ESM/CJS que `gemini.client.ts`) inspecte la signature binaire réelle du
  fichier au lieu de faire confiance au `Content-Type` déclaré par le
  client, seul rempart auparavant. Le type détecté (pas celui du client)
  devient la source de vérité stockée en base.
- **IDOR corrigé (reprogrammation calendrier)** : découvert en construisant
  cette phase — `PATCH /api/schedules/:postId` ne vérifiait que
  l'appartenance de l'appelant à *un* workspace, jamais que le post visé
  appartenait à *ce* workspace précis. Un membre du workspace B pouvait donc
  reprogrammer un post du workspace A en passant son propre `workspaceId`
  (légitime) à côté du `postId` d'un tiers. Corrigé avec la même occasion
  que la dénormalisation `Schedule.workspaceId` ci-dessous ; couvert par un
  test e2e de non-régression explicite.
- **Index base de données** (migration `phase8_security_indexes`,
  avec backfill SQL) : `Session.refreshTokenHash` (`@unique` — était sans
  index alors qu'il est lu à chaque rafraîchissement de session et chaque
  déconnexion) ; `WorkspaceMember.userId` (la recherche "workspaces d'un
  utilisateur" était menée par l'index composite `[workspaceId, userId]`,
  mal orienté pour cette direction) ; `Schedule.workspaceId` dénormalisé
  depuis `Post.workspaceId` + index composite `[workspaceId, scheduledAt]`
  (la requête cœur du calendrier traversait `Post` sans index adapté à ce
  filtre précis).
- **Observabilité** : `GET /api/health` (`@nestjs/terminus`, vérifie
  Postgres et Redis, sans authentification — destiné aux sondes
  d'infrastructure). `RequestIdMiddleware` génère (ou reprend) un
  `x-request-id` par requête, propagé dans les logs d'accès, les logs
  d'erreur et le corps JSON des réponses d'erreur, pour pouvoir relier les
  trois.
- **Performance frontend** : `next.config.ts` restreint
  `images.remotePatterns` à l'origine réelle de l'API (et, via
  `NEXT_PUBLIC_MEDIA_HOSTS`, à un domaine S3/CDN) au lieu d'un joker HTTPS
  universel — l'optimiseur d'images de Next.js ne doit pas pouvoir
  proxy-fetcher n'importe quelle URL. `staleTime` allongé (5 min) pour les
  données de référence qui changent rarement et sont déjà invalidées
  explicitement par leurs propres mutations (comptes sociaux, membres
  d'espace, tags, dossiers média).
- **Tests e2e réels** (`apps/api/test/`, contre Postgres + Redis natifs de
  ce bac à sable, pas de mocks) : flux d'authentification complet
  (inscription, doublon d'email, connexion, rotation du refresh token,
  déconnexion, accès non authentifié refusé, rate limiting) et isolation
  inter-workspace (un utilisateur du workspace B ne peut ni lire, ni
  reprogrammer, ni dupliquer, ni supprimer une ressource du workspace A —
  y compris le cas de l'IDOR corrigé ci-dessus, testé explicitement pour
  éviter une régression silencieuse).
- Validé de bout en bout : `pnpm turbo run lint build test` vert sur les 4
  packages, 12 tests e2e passants contre une vraie base, health check
  répondant `{"status":"ok"}`, en-têtes Helmet et `x-request-id` confirmés
  par requête réelle, session applicative complète (inscription →
  dashboard → composer → médiathèque) revérifiée dans un vrai navigateur
  après l'ensemble des changements.

### Note technique : pourquoi `packages/types` est un fichier unique

Ce bac à sable exécute Node 22.22.2 avec le *type-stripping* natif de TypeScript
actif par défaut (`--experimental-strip-types`). Contrairement à `ts-node`, ce
mode exige des extensions explicites sur les imports relatifs — et Next.js
attend l'inverse (imports sans extension) pour transpiler correctement les
packages du monorepo en développement. Plutôt que de complexifier chaque
tsconfig pour concilier ces deux exigences contradictoires, `packages/types`
n'a volontairement aucun import relatif interne (tout tient dans
`src/index.ts`) : le problème ne se pose simplement plus. À garder en tête en
ajoutant de nouveaux types.

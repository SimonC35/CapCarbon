# CarbonSite — Palier 2

Estimate the carbon footprint of any physical site — construction materials, energy use, parking, and headcount — in one form.

**Palier 2** adds JWT authentication, a dashboard with KPI charts, and a fully installable PWA (iOS & Android via browser).

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 · TypeScript · Tailwind CSS · Vite · PWA (installable) |
| Backend | Node.js · Express · TypeScript · Zod |
| Auth | JWT (`jsonwebtoken`) · `bcryptjs` |
| Database | PostgreSQL 16 · Prisma 5 |
| Package manager | pnpm workspaces |
| Shared types | `@carbonsite/types` (single source of truth for all DTOs) |

---

## Repository structure

```
carbonsite/
├── apps/
│   ├── api/       REST API — Express + Prisma (port 3001)
│   └── web/       React PWA + charts (port 5173) — installable on iOS & Android
└── packages/
    └── types/     Shared DTOs — imported by both apps
```

The frontend and mobile apps **never import Prisma types directly**. All shapes cross the boundary via `@carbonsite/types`.

---

## Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9 — `npm install -g pnpm`
- Docker (for PostgreSQL)
- (mobile) navigateur Chrome/Safari sur iOS ou Android pour installer la PWA

---

## Local setup

### 1. Clone and install

```bash
git clone <repo-url> carbonsite
cd carbonsite
pnpm install
```

> The root `.npmrc` includes `shamefully-hoist=true`. Ne pas supprimer.

### 2. Environment variables

```bash
# API and Web (all variables in one file)
cp .env.example apps/api/.env
cp .env.example apps/web/.env  # only VITE_API_BASE_URL is used here
```

The defaults work out of the box for local development. The only required change for production is `JWT_SECRET` (use a long random string).

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql://carbonsite:carbonsite_dev@localhost:5432/carbonsite` | Prisma connection string |
| `JWT_SECRET` | `change_me_in_production_at_least_32_chars_long` | **Change in production** |
| `JWT_EXPIRES_IN` | `7d` | Token expiry |
| `API_PORT` | `3001` | REST API port |
| `VITE_API_BASE_URL` | `http://localhost:3001` | API base URL for the web app |

### 3. Start the database

```bash
docker compose up -d
```

### 4. Run migrations and seed

```bash
pnpm db:migrate     # applies all Prisma migrations
pnpm db:seed        # creates the demo user and sample sites
```

### 5. Start API + Web

```bash
pnpm dev
```

- Web: http://localhost:5173
- API: http://localhost:3001
- API health: http://localhost:3001/health

---

## Demo credentials

After seeding, sign in with:

| Field | Value |
|---|---|
| Email | `demo@carbonsite.app` |
| Password | `Demo1234!` |

---

## Installer l'app sur mobile (PWA)

La web app est une **PWA installable** — pas d'app store requis.

### iOS (Safari)
1. Ouvre l'URL de la web app dans Safari
2. Partager → **"Sur l'écran d'accueil"**

### Android (Chrome)
1. Ouvre l'URL dans Chrome
2. Menu ⋮ → **"Ajouter à l'écran d'accueil"** (ou la bannière d'installation apparaît automatiquement)

L'app tourne en mode **standalone** (plein écran, sans chrome du navigateur), avec cache offline via Service Worker.

---

## Déploiement web

```bash
# Build de production
pnpm build
# → apps/web/dist/ contient le bundle statique

# Compatible Vercel, Netlify, Cloudflare Pages, nginx…
```

Variable d'environnement à définir au build :
```
VITE_API_BASE_URL=https://api.ton-domaine.com
```

---

## API Endpoints

All responses follow the envelope:

```json
{ "success": true, "data": { ... } }
{ "success": false, "error": { "code": "...", "message": "..." } }
```

### Auth (public)

| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/register` | Create account → returns JWT |
| `POST` | `/auth/login` | Sign in → returns JWT |
| `GET` | `/auth/me` | Current user info (requires JWT) |

### Sites (JWT required)

| Method | Path | Description |
|---|---|---|
| `GET` | `/sites` | List authenticated user's sites |
| `POST` | `/sites` | Create site + run first calculation |
| `GET` | `/sites/:id` | Site detail + materials + calculation history |
| `PUT` | `/sites/:id` | Update site + recalculate |
| `DELETE` | `/sites/:id` | Delete site |
| `POST` | `/sites/:id/calculate` | Re-run calculation, append to history |

### Dashboard (JWT required)

| Method | Path | Description |
|---|---|---|
| `GET` | `/dashboard/summary` | KPIs + top sites + recent sites |

---

## Carbon calculation (v1.0.0)

```
constructionCo2Kg = Σ (material.quantity × emissionFactor[type][unit])
energyCo2Kg       = annualEnergyConsumption × emissionFactor[energyUnit]
parkingCo2Kg      = parkingSpaces × 250 kg/space/year
operationCo2Kg    = energyCo2Kg + parkingCo2Kg
totalCo2Kg        = constructionCo2Kg + operationCo2Kg
co2PerSqm         = totalCo2Kg / areaSqm
co2PerEmployee    = totalCo2Kg / employeeCount
```

Emission factors live in `apps/api/src/modules/calculation/emission-factors.ts`. French electrical grid: **57 g CO₂e/kWh**. Every calculation is persisted with a `calculationVersion` string so historical entries stay valid when factors change.

---

## Development commands

```bash
# API + Web en mode dev
pnpm dev

# Type-check everything
pnpm typecheck

# Lint everything
pnpm lint

# Prisma
pnpm db:generate    # regenerate Prisma client after schema changes
pnpm db:migrate     # apply pending migrations
pnpm db:seed        # seed demo user and sample sites
pnpm db:studio      # open Prisma Studio in the browser

# Build in correct dependency order (types → api → web)
pnpm build
```

---

## Known limitations

- Emission factors are simplified — not certified for regulatory reporting.
- Parking factor (250 kg CO₂e/space/year) is an approximation.
- Energy factors assume the French electricity grid mix. Adapt `ENERGY_EMISSION_FACTORS` for other grids.

---

## Palier 3 ideas

- **Real emission factors** — replace simplified values with the ADEME Base Carbone API. Isolated to `emission-factors.ts`.
- **Site update form** — edit an existing site (UI only, the `PUT /sites/:id` endpoint already exists).
- **PDF export** — per-site carbon report with Puppeteer or `jsPDF`.
- **Scope 3** — add commuting, supply chain, and waste emissions.
- **Benchmark** — compare a site's CO₂/m² against sector averages.
- **Multi-tenant teams** — share sites across users in the same organisation.
- **ADEME labels** — automatic energy label (A–G) based on CO₂/m² thresholds.

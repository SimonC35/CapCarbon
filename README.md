# CarbonSite

Estimate the carbon footprint of any physical site — construction materials, energy use, parking, and headcount — in one form.

Built as a hackathon MVP with production-minded architecture: typed throughout, modular, mobile-first, and ready for a future native app to consume the same API.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 · TypeScript · Tailwind CSS · Vite · PWA |
| Backend | Node.js · TypeScript · Express · Zod |
| Database | PostgreSQL 16 |
| ORM | Prisma 5 |
| Package manager | pnpm (workspaces) |
| Shared types | `@carbonsite/types` package |

---

## Architecture

```
carbonsite/
├── apps/
│   ├── web/          React PWA (port 5173)
│   └── api/          REST API (port 3001)
└── packages/
    └── types/        Shared DTOs — imported by both apps
```

The frontend never imports Prisma types directly. All shapes cross the boundary via `@carbonsite/types`. This keeps the API contract clean and reusable for a future mobile app.

The calculation engine lives in `apps/api/src/modules/calculation/` and is pure TypeScript — no Express, no Prisma. Emission factors are centralised in `emission-factors.ts` and can be replaced with ADEME Base Carbone data without touching any other file.

---

## Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9 — `npm install -g pnpm`
- Docker (for PostgreSQL)

---

## Setup

### 1. Clone and install

```bash
git clone <repo-url> carbonsite
cd carbonsite
pnpm install
```

### 2. Environment

```bash
cp .env.example .env
```

The defaults work out of the box with the Docker Compose database. You do not need to change anything for local development.

### 3. Start the database

```bash
docker compose up -d
```

### 4. Run database migrations

```bash
pnpm db:migrate
```

This applies the Prisma schema and creates all tables.

### 5. Start both apps

```bash
pnpm dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3001
- API health check: http://localhost:3001/health

---

## API Endpoints

All responses follow the envelope:

```json
{ "success": true, "data": { ... } }
{ "success": false, "error": { "code": "...", "message": "..." } }
```

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/sites` | Create site + run first calculation |
| `GET` | `/sites` | List all sites with latest CO₂ |
| `GET` | `/sites/:id` | Site detail + materials + history |
| `PUT` | `/sites/:id` | Update site + recalculate |
| `DELETE` | `/sites/:id` | Delete site |
| `POST` | `/sites/:id/calculate` | Re-run calculation, save to history |

---

## Carbon Calculation (v1.0.0)

```
constructionCo2Kg = Σ (material.quantity × emissionFactor[type][unit])
energyCo2Kg       = annualEnergyConsumption × emissionFactor[energyUnit]
parkingCo2Kg      = parkingSpaces × 250 kg/space/year
operationCo2Kg    = energyCo2Kg + parkingCo2Kg
totalCo2Kg        = constructionCo2Kg + operationCo2Kg
co2PerSqm         = totalCo2Kg / areaSqm
co2PerEmployee    = totalCo2Kg / employeeCount
```

All emission factors are in `apps/api/src/modules/calculation/emission-factors.ts`. Simplified values are used for the MVP. The calculation is versioned (`calculationVersion` field on every history entry) so past results remain comparable when factors are updated.

---

## Development Commands

```bash
# Run all apps in dev mode
pnpm dev

# Type-check everything
pnpm typecheck

# Lint everything
pnpm lint

# Prisma
pnpm db:generate    # regenerate Prisma client after schema changes
pnpm db:migrate     # apply pending migrations
pnpm db:studio      # open Prisma Studio in the browser
```

---

## Future Improvements

- **Real emission factors**: Replace simplified values with ADEME Base Carbone API. The swap is isolated to `emission-factors.ts`.
- **Authentication**: Add JWT auth to the API. The middleware layer is ready for it.
- **Mobile app**: The REST API is fully decoupled and typed — ready for React Native or Flutter to consume.
- **Charts**: Add a time-series chart to the history section using Recharts.
- **Comparison**: Side-by-side CO₂ comparison between sites.
- **Export**: PDF report generation per site.
- **Scope 3**: Add commuting, supply chain, and waste emissions.

---

## Known Limitations

- Emission factors are simplified and not certified. Do not use for regulatory reporting.
- Parking factor (250 kg CO₂e/space/year) is an approximation.
- No authentication — all sites are publicly accessible in this MVP.
- Energy factors assume the French electricity grid mix (57 g CO₂e/kWh). Adapt `ENERGY_EMISSION_FACTORS` for other grids.

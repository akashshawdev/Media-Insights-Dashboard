# ◈ Media Insights Dashboard

A full-stack campaign analytics platform built with **React + TypeScript**, **Node.js + Express**, **PostgreSQL**, and **Docker**.

Simulates real-world marketing analytics: ingests 10k+ daily campaign metrics, runs SQL aggregations for CTR, conversion rate, and cost efficiency, and renders them in an interactive dark-theme dashboard.

---

## Architecture

```
media-insights-dashboard/
├── backend/                  # Node.js + Express API
│   ├── src/
│   │   ├── server.js         # Express entry point
│   │   ├── db/
│   │   │   ├── pool.js       # PostgreSQL connection pool
│   │   │   └── migrate.js    # Schema + view creation
│   │   ├── routes/           # campaigns / analytics / performance
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # SQL business logic
│   │   └── middleware/       # Error handler
│   └── scripts/
│       └── seed.js           # Generates 10k+ realistic metric rows
├── frontend/                 # React + TypeScript SPA
│   └── src/
│       ├── pages/Dashboard.tsx
│       ├── components/
│       │   ├── kpis/         # KPICards, InsightsBanner, TopCampaignsTable
│       │   ├── charts/       # TrendChart, ChannelChart, ChannelPieChart
│       │   └── filters/      # FilterBar
│       ├── hooks/useDashboard.ts
│       ├── utils/            # api.ts, format.ts
│       └── types/index.ts
├── docker-compose.yml
└── .github/workflows/ci.yml  # GitHub Actions
```

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18 · TypeScript · Recharts  |
| Backend   | Node.js 20 · Express 4            |
| Database  | PostgreSQL 16                     |
| DevOps    | Docker · Docker Compose           |
| CI/CD     | GitHub Actions                    |

---

## Quick Start (Docker — recommended)

```bash
# 1. Clone
git clone https://github.com/your-username/media-insights-dashboard.git
cd media-insights-dashboard

# 2. Start everything (DB + backend + seed + frontend)
docker compose up --build

# 3. Open http://localhost in your browser
```

The `seed` service runs automatically, inserting ~10 000 rows of campaign data.

---

## Local Development

### Prerequisites
- Node.js 20+
- PostgreSQL 16 running locally

### Backend

```bash
cd backend
cp .env.example .env        # Edit DB credentials if needed
npm install
npm run seed                # Migrate schema + seed 10k rows
npm run dev                 # http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:3000  (proxies /api → :4000)
```

---

## API Reference

### `GET /api/campaigns`
List campaigns with optional filters.

| Query Param | Type   | Example         |
|-------------|--------|-----------------|
| `channel`   | string | `Google Ads`    |
| `status`    | string | `active`        |
| `limit`     | number | `50`            |
| `offset`    | number | `0`             |

### `GET /api/analytics/kpis`
Aggregate KPIs across all campaigns.

| Query Param | Type   | Example       |
|-------------|--------|---------------|
| `startDate` | date   | `2024-01-01`  |
| `endDate`   | date   | `2024-06-30`  |
| `channel`   | string | `Facebook`    |

### `GET /api/analytics/channel-comparison`
Side-by-side metrics per channel.

### `GET /api/analytics/top-campaigns`
Top N campaigns by conversions. `limit` param (default 5).

### `GET /api/performance/time-series`
Daily/weekly/monthly trend data.

| Query Param   | Values                  |
|---------------|-------------------------|
| `granularity` | `daily` `weekly` `monthly` |

### `GET /api/performance/comparison`
Period-over-period percentage change vs the prior equivalent window.

---

## SQL Analytics

Key computed metrics (from the `campaign_summary` view):

```sql
-- CTR
ROUND(clicks::NUMERIC / NULLIF(impressions, 0) * 100, 4) AS ctr

-- Conversion Rate
ROUND(conversions::NUMERIC / NULLIF(clicks, 0) * 100, 4) AS conversion_rate

-- Cost Per Conversion
ROUND(cost / NULLIF(conversions, 0), 2) AS cost_per_conversion
```

---

## Dashboard Features

- **KPI Cards** — Impressions, Clicks, CTR, Conversions, Total Spend, CPA — with period-over-period change badges
- **Trend Chart** — Line chart of impressions / clicks / conversions over time
- **Channel Bar Chart** — Side-by-side click and conversion comparison per channel
- **Channel Pie Chart** — Conversion share by channel
- **Top Campaigns Table** — Ranked by conversions with channel badges
- **AI Insights** — Auto-generated text insights from period comparison and channel data
- **Filters** — Date range, channel, and granularity selectors

---

## CI/CD (GitHub Actions)

On every push to `main` or `develop`:

1. **Backend job** — installs deps, runs seed against a test Postgres instance
2. **Frontend job** — TypeScript type-check + Vite production build
3. **Docker job** (main only) — builds both images with layer caching

---

## Dataset

The seed script generates realistic campaign data:

- **20 campaigns** across 7 channels (Google Ads, Facebook, Instagram, LinkedIn, TikTok, Email, YouTube)
- **~10 000+ daily metric rows** spanning Jan–Dec 2024
- Channel-specific performance profiles (e.g. LinkedIn has high CVR, TikTok has high CTR)
- Weekend traffic dips and campaign ramp-up/ramp-down curves

---

## License

MIT

# Klima

## BLUF (Bottom Line Up Front)

**Klima** is a unified weather-resilience and disaster intelligence platform for the Philippines. It combines real-time PAGASA meteorological ingestion, a Medallion DuckDB data pipeline, a FastAPI backend service, a Flutter citizen-reporting mobile app, and a single source of truth schema package. This monorepo consolidates all five original `Signal-No-5` component repositories into a single flat structure with full commit history preserved.

---

## Monorepo Layout & Structure

```
klima/
├── backend/          # FastAPI REST service & DuckDB Medallion ETL pipeline
├── schema/           # Central Pydantic models & JSON schema contracts (klima-schema)
├── mobile/           # Flutter citizen disaster reporting & alerts application
├── data/             # Target warehouse directory (pipelines currently in backend/pipeline)
├── frontend/         # LGU dashboard placeholder
├── docs/             # Reverse-engineered PAGASA OpenAPI specs & architecture notes
├── tests/            # Monorepo layout and contract integrity tests
├── .agents/          # Centralized agent blackboard, skills, and learnings
└── .cursor/          # IDE integration (skills symlinked to .agents/skills)
```

### Component Provenance & Status

| Path | Source Repository | Current Status | Description |
| :--- | :--- | :--- | :--- |
| [`backend/`](./backend) | `Signal-No-5/klima-api` | **Active** | FastAPI REST API, live PAGASA scraper, DuckDB bronze/silver/gold pipeline |
| [`schema/`](./schema) | Monorepo Core | **Active** | Single source of truth wire contracts (`klima_schema`), auto-exported JSON Schemas |
| [`mobile/`](./mobile) | `Signal-No-5/klima-mobile` | **Active** | Flutter mobile application for citizen hazard reports and alerts |
| [`docs/`](./docs) | `Signal-No-5/klima-docs` | **Active** | Reverse-engineered PAGASA API spec, risk models, and handoff contracts |
| [`data/`](./data) | `Signal-No-5/klima-data` | **Sparse** | Reserved for ETL ownership migration from `backend/pipeline/` |
| [`frontend/`](./frontend) | `Signal-No-5/klima-lgu-dashboard` | **Sparse** | Placeholder for LGU disaster response web console |

Full git history and commit provenance from all source repositories are preserved under their directory prefixes. See [`docs/SOURCE_HISTORY.md`](./docs/SOURCE_HISTORY.md).

---

## Key Architecture Principles

1. **Centralized Wire Contracts**: All request/response payloads are defined strictly in [`schema/`](./schema) (`klima_schema`). Backend and mobile components consume these models; backend schemas must never declare duplicate Pydantic classes.
2. **Medallion Data Architecture**: Raw PAGASA warnings and sensor metrics are ingested into DuckDB (`bronze` -> `silver` -> `gold`) inside [`backend/pipeline/`](./backend/pipeline).
3. **Data Transparency**: Live PAGASA hazard data is distinguished from seed mock data (safe zones, community reports, and barangay baselines).
4. **Independent Path-Filtered CI**: Workflows run strictly against modified component paths to keep feedback loops fast. See [`docs/CI.md`](./docs/CI.md).
5. **Centralized Agent Workflow**: All agent skills, learnings, and instructions reside in [`.agents/`](./.agents), with `.cursor/skills` aliased directly to the canonical source. See [`AGENTS.md`](./AGENTS.md).

---

## Quickstart & Local Verification

### 1. Monorepo Layout & Contract Checks
```bash
# Verify layout provenance and schema re-export integrity
uv run --with pytest pytest -q tests/test_monorepo_layout.py
```

### 2. Backend & Data Pipeline (Python 3.12+ / uv)
```bash
cd backend

# Sync dependencies and editable schema package
uv sync --extra test

# Lint and run backend test suite
uv run ruff check --no-fix app tests ../schema/klima_schema
uv run pytest -q

# Run development server
uv run python -m uvicorn app.main:app --reload
```

### 3. Frontend LGU Dashboard (Next.js / Cloudflare Pages)
```bash
cd frontend

# Install dependencies and typecheck
pnpm install
pnpm run typecheck

# Build static export for Cloudflare Pages (out/)
pnpm run build

# Deploy to Cloudflare Pages
wrangler pages deploy out --project-name klima-frontend
```

### 4. Mobile Application (Flutter)
```bash
cd mobile

# Install dependencies and run tests
flutter pub get
flutter analyze --no-fatal-infos
flutter test
```

---

## Cloudflare Deployment

* **Frontend (Cloudflare Pages)**: `cd frontend && wrangler pages deploy out --project-name klima-frontend`
* **Backend (Cloudflare Workers)**: `cd backend && wrangler deploy` (configured with `python_workers` runtime in [`backend/wrangler.jsonc`](./backend/wrangler.jsonc))

---

## Agent & Automation Rules

* Agent operational guide and rules: [`AGENTS.md`](./AGENTS.md)
* Shared blackboard and learnings: [`.agents/LEARNINGS.md`](./.agents/LEARNINGS.md)
* Canonical skill library: [`.agents/skills/`](./.agents/skills/)

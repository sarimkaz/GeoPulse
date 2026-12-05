# GeoPulse Foundry

### Live geopolitical risk intelligence: from raw news to decisions executives can act on

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![LLM](https://img.shields.io/badge/LLM-OpenAI%20%7C%20Gemini-412991)
![License](https://img.shields.io/badge/License-MIT-green)

GeoPulse Foundry is a full-stack, AI-powered intelligence dashboard that continuously ingests global news, converts it into structured geopolitical events, scores regional risk across five threat layers, compares how different countries' media frame the same story, fact-checks claims against recent coverage, answers questions through a grounded copilot, and generates executive-ready reports with PDF export.
---
<img width="1600" height="756" alt="image" src="https://github.com/user-attachments/assets/441bc9cd-ff5f-4064-a8a0-1b6c7add7ecb" />
<img width="1600" height="803" alt="image" src="https://github.com/user-attachments/assets/4e86f677-d475-45cc-bbc1-c0896234e361" />
<img width="1600" height="797" alt="image" src="https://github.com/user-attachments/assets/05fa699f-0ec7-43e1-87d2-fc0710581d77" />
<img width="1600" height="801" alt="image" src="https://github.com/user-attachments/assets/720d995d-6ddb-4944-80c5-fd9b915cc0a2" />
<img width="1600" height="804" alt="image" src="https://github.com/user-attachments/assets/73ba77df-e13d-4d47-b124-c8fc5406bfb5" />
<img width="1600" height="798" alt="image" src="https://github.com/user-attachments/assets/b9ece30c-d1ac-40b0-a24c-998dc24cd9ce" />
<img width="1600" height="779" alt="image" src="https://github.com/user-attachments/assets/ae210b7c-ddbc-4581-ba2c-aecdf4959e88" />
<img width="1600" height="789" alt="image" src="https://github.com/user-attachments/assets/e40dd2a7-c4ee-401d-8126-7c7ad2b01794" />
<img width="1600" height="798" alt="image" src="https://github.com/user-attachments/assets/e0912c7b-7f96-4f1a-b5ee-4a07f6c6db98" />

---

## Table of Contents

1. [Problem and Purpose](#problem-and-purpose)
2. [Key Features](#key-features)
3. [System Architecture](#system-architecture)
4. [The AI Agents](#the-ai-agents)
5. [Risk Scoring Methodology](#risk-scoring-methodology)
6. [Tech Stack](#tech-stack)
7. [Project Structure](#project-structure)
8. [Data Model](#data-model)
9. [API Reference](#api-reference)
10. [Frontend Pages](#frontend-pages)
11. [Live Refresh Mechanism](#live-refresh-mechanism)
12. [Getting Started](#getting-started)
13. [Configuration Reference](#configuration-reference)
14. [Design Decisions and Guardrails](#design-decisions-and-guardrails)
15. [Known Limitations](#known-limitations)
16. [Troubleshooting](#troubleshooting)
17. [Roadmap](#roadmap)
18. [Security Notes](#security-notes)
19. [Screenshots](#screenshots)
20. [Author and License](#author-and-license)

---

## Problem and Purpose

Business leaders in trade, energy, logistics and manufacturing are exposed to events they do not control: sanctions announcements, naval standoffs, cyberattacks on infrastructure, port closures and energy supply disruptions. The information arrives as a flood of scattered headlines, often late, often contradictory, and with no structure that connects an event to its business impact.

**GeoPulse Foundry's purpose** is to close that gap by acting as an automated analyst desk:

- **Collect** the global news stream continuously.
- **Structure** it into typed, severity-rated, source-cited events.
- **Quantify** regional risk so trends are visible at a glance.
- **Explain** how coverage differs by country and bloc.
- **Verify** claims against what the news actually reports.
- **Communicate** the picture through an interactive copilot and boardroom-style reports.

Every number the system shows is traceable: events link back to the articles they were derived from, and every model-derived score is labelled as an estimate.

---

## Key Features

| Capability | What it does |
|---|---|
| **Live event detection** | Pulls news from GDELT, groups headlines into distinct events, and classifies type, severity, region, countries and confidence. |
| **Source-cited events** | Every event stores the headlines and outlets it came from; the UI links to the original articles. |
| **Five-layer risk map** | Interactive Leaflet map with Conflict, Sanctions, Trade, Energy and Cyber layers, per-region 0-100 index and 24-hour change. |
| **Threat posture** | Global threat level (Moderate / Elevated / High / Critical) derived from the risk indices. |
| **Narrative intelligence** | Compares how outlets from different countries frame the same event; estimates a divergence score and flags loaded language. |
| **Reality Bot** | Fact-checks a user-submitted claim against recent headlines with supporting and contradicting evidence. |
| **Strategic Copilot** | Chat assistant grounded only in currently tracked events and risk scores. |
| **Automated reports** | CEO Brief, Risk Assessment, Supply Chain and Energy Impact reports, exportable as PDF. |
| **Auto-refresh + manual refresh** | Scheduled pulls every N minutes, plus a Refresh Now button; all pages update automatically when a pull completes. |
| **Provider-agnostic LLM layer** | Switch between OpenAI and Gemini with a configuration change. |

---

## System Architecture

```mermaid
flowchart LR
    GDELT[("GDELT DOC 2.0 API")] -->|headlines| ING["Ingestion Service"]
    SCH["APScheduler (every N min)"] --> ING
    BTN["Refresh Now button"] -->|"POST /api/events/refresh"| ING

    ING -->|"batch of headlines"| EDA["Event Detection Agent (LLM)"]
    EDA -->|"structured events"| DB[("PostgreSQL")]
    ING -->|"top 2 new events"| NA["Narrative Agent (LLM)"]
    NA --> DB

    DB --> RISK["Risk Engine (deterministic)"]
    DB --> COP["Copilot Agent (LLM)"]
    DB --> REP["Report Agent (LLM)"]
    GDELT -->|"claim keywords"| RB["Reality Bot (LLM)"]
    RB --> DB

    RISK --> API["FastAPI REST API"]
    COP --> API
    REP --> API
    RB --> API
    DB --> API
    API --> UI["React Dashboard"]
```

### What happens during one refresh

```mermaid
sequenceDiagram
    participant U as User or Scheduler
    participant API as FastAPI
    participant ING as Ingestion Service
    participant G as GDELT
    participant L as LLM
    participant DB as PostgreSQL
    participant UI as React UI

    U->>API: POST /api/events/refresh
    API->>ING: start (background task)
    ING->>G: 5 themed queries (rate-limited, with backoff)
    G-->>ING: headlines
    ING->>ING: de-duplicate, cap at 100 headlines
    ING->>L: classify headlines into events (excluding already-tracked events)
    L-->>ING: structured JSON
    ING->>DB: save grounded events
    ING->>L: narrative analysis for top 2 events
    UI->>API: GET /api/events/ingest-status (polling)
    API-->>UI: last_finished changed
    UI->>API: refetch all page data
```

---

## The AI Agents

GeoPulse is organised as a set of specialised agents. Each has a narrow role, a defined input and output, and explicit guardrails. They are single-step LLM-driven modules (plus one deterministic engine), not open-ended autonomous loops, which keeps behaviour predictable and auditable.

### 1. Event Detection Agent
- **Role:** turns a batch of raw headlines into structured geopolitical events.
- **Input:** up to 100 de-duplicated headlines (with outlet domain) from five themed GDELT queries, plus the titles of events already tracked in the last 48 hours.
- **Output (per event):** title, type, severity, confidence, region code, up to 4 countries, a 1-2 sentence summary, up to 2 evidence signals, and the indices of the source headlines.
- **Event types:** Energy Disruption, Military Action, Sanctions, Trade Restriction, Cyber Attack, Port Closure.
- **Severity levels:** Critical, High, Medium.
- **Guardrails:**
  - Events with no source headlines are rejected, so every event is grounded.
  - The prompt forbids invented figures, quotes or details.
  - Already-tracked events are excluded to prevent duplicates across runs.
  - Final confidence = 50% model estimate + 50% corroboration (`min(95, 50 + 9 x distinct outlets)`).

### 2. Risk Engine (deterministic)
- **Role:** converts stored events into 0-100 risk indices per region and threat layer, plus global trade, energy and economic scores and an overall threat level.
- **No LLM involved:** the engine is a transparent formula (see [Risk Scoring Methodology](#risk-scoring-methodology)), so the same data always produces the same score.

### 3. Narrative Agent
- **Role:** analyses how different outlets frame the same event.
- **Input:** the event plus its source headlines, with each outlet's country.
- **Output:** 2-4 perspective groups with framing summaries, a divergence score (0-100), up to 4 key framing differences, and propaganda indicators.
- **Guardrails:** works only from the headlines provided; propaganda indicators must be visible in the headlines or the list stays empty; divergence is kept low when sources lack diversity.
- **Trigger:** automatically for the 2 most severe new events after each pull, or on demand for any event.

### 4. Reality Bot (verification agent)
- **Role:** fact-checks a claim against recent coverage.
- **Flow:** extract 2-4 search keywords, search GDELT over the last 7 days (retrying with fewer terms if nothing is found), then judge the claim using only the returned headlines.
- **Output:** status (`Verified`, `Partially Verified`, `Unverified`, `False`), reliability score (0-100), a two-sentence verdict, and supporting and contradicting evidence with outlet names.
- **Guardrails:** absence of evidence means `Unverified`, never `False`; `False` requires headlines that directly contradict the claim; no coverage at all returns `Unverified` with a low reliability score without calling the model.
- **History:** every check is stored and shown in the UI.

### 5. Strategic Copilot
- **Role:** conversational analyst for business-impact questions.
- **Grounding:** each request injects up to 25 events from the last 72 hours and the current risk indices into the system prompt, together with the last 10 chat messages.
- **Behaviour:** if the data does not cover a question, the copilot says so and labels any general-knowledge answer as such; it does not invent statistics.
- **Output format:** bold text, bullets and severity markers that the UI renders safely (model output is HTML-escaped before display).

### 6. Report Agent
- **Role:** drafts executive documents from live data.
- **Report types:** CEO Brief (1 page), Risk Assessment, Supply Chain, Energy Impact.
- **Guardrails:** plain ASCII output, estimates explicitly labelled "(estimate)", no invented figures, closing disclaimer.
- **Export:** stored in the database and downloadable as PDF (ReportLab).

---

## Risk Scoring Methodology

**Layers:** Conflict, Sanctions, Trade, Energy, Cyber. Event types map to layers:

| Event type | Layer |
|---|---|
| Military Action | Conflict |
| Sanctions | Sanctions |
| Trade Restriction, Port Closure | Trade |
| Energy Disruption | Energy |
| Cyber Attack | Cyber |

**Theaters (regions):** `ME-01` Middle East, `IP-04` Indo-Pacific, `EE-02` Eastern Europe, `AF-07` Horn of Africa, `AF-03` West Africa. Events outside these are tagged `OTHER`: they appear in feeds but not on the map.

**Event weight**

```
weight(event, t) = severity_weight x (confidence / 100) x 0.5 ^ (age_hours / 48)

severity_weight:  Critical = 3.0, High = 2.0, Medium = 1.0
window:           events older than 7 days contribute 0 (48-hour half-life decay)
```

**Index (0-100)**

```
index = max(10, min(98, round(100 x (1 - exp(-sum_of_weights / k)))))

k = 5   for a single region + layer
k = 10  for global trade / energy / economic aggregates
```

- **24-hour delta:** index now minus the index computed as of 24 hours ago.
- **Severity band:** Critical at 80+, High at 60+, otherwise Moderate.
- **Aggregates:** Trade = Trade + Sanctions layers; Energy = Energy layer; Economic = all layers.
- **Threat level:** CRITICAL at 80+, HIGH at 60+, ELEVATED at 40+, otherwise MODERATE.

These indices are model-assisted estimates built from news volume and classification, not measured market data.

---

## Tech Stack

### Backend
| Component | Technology |
|---|---|
| Language | Python 3.10+ |
| Web framework | FastAPI + Uvicorn |
| ORM | SQLAlchemy 2.0 |
| Database | PostgreSQL (psycopg2) |
| Configuration | pydantic-settings (`.env`) |
| Scheduling | APScheduler (background interval job) |
| LLM access | OpenAI Python SDK; OpenAI-compatible endpoint also used for Gemini |
| News data | GDELT DOC 2.0 API (via `requests`) |
| PDF generation | ReportLab |

### Frontend
| Component | Technology |
|---|---|
| Framework | React 19 |
| Build tool | Vite |
| Styling | Tailwind CSS v4 tokens + component-level styles |
| Routing | React Router 7 |
| Data fetching and caching | TanStack React Query 5 |
| HTTP client | Axios |
| Maps | Leaflet + react-leaflet, CARTO dark basemap |
| Icons | lucide-react |
| Linting | ESLint 10 with React Hooks rules |

---

## Project Structure

```
geopulse/
├── backend/
│   ├── main.py                  # FastAPI app, CORS, scheduler lifecycle, router registration
│   ├── config.py                # Settings loaded from .env
│   ├── database.py              # SQLAlchemy engine, session, Base
│   ├── requirements.txt
│   ├── models/
│   │   └── db_models.py         # Event, NarrativeAnalysis, ClaimCheck, Report
│   ├── routers/
│   │   ├── events.py            # Event feed, stats, refresh, ingest status
│   │   ├── intelligence.py      # Dashboard summary, risk map layers
│   │   ├── impact.py            # Trade / energy / economic scores
│   │   ├── narrative.py         # Narrative analyses list + on-demand generation
│   │   ├── reality_bot.py       # Claim verification + history
│   │   ├── copilot.py           # Grounded chat
│   │   └── reports.py           # Report generation, listing, PDF export
│   └── services/
│       ├── gdelt.py             # GDELT client with rate limiting and 429 backoff
│       ├── ingestion.py         # Pull, de-duplicate, classify, persist; status tracking
│       ├── llm.py               # Provider-agnostic LLM client (JSON + text helpers)
│       ├── analysis.py          # Narrative generation
│       ├── risk.py              # Risk indices, risk map, threat level
│       └── serializers.py       # Event serialisation, relative timestamps
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── public/
│   └── src/
│       ├── main.jsx             # React Query provider
│       ├── App.jsx              # Layout, routes, live sync
│       ├── index.css            # Tailwind theme tokens
│       ├── api/
│       │   └── client.js        # Axios instance
│       ├── hooks/
│       │   └── useApi.js        # All data hooks + live-sync + refresh logic
│       ├── components/
│       │   ├── Sidebar.jsx      # Navigation, live threat level and telemetry
│       │   └── RefreshButton.jsx
│       └── pages/
│           ├── Dashboard.jsx
│           ├── Events.jsx
│           ├── RiskMap.jsx
│           ├── NarrativeAnalysis.jsx
│           ├── RealityBot.jsx
│           ├── Copilot.jsx
│           └── Reports.jsx
├── .env                         # Secrets (never committed)
└── README.md
```

---

## Data Model

Tables are created automatically on startup (`Base.metadata.create_all`).

**`events`**
| Column | Type | Notes |
|---|---|---|
| id | int PK | |
| title | string(300) | neutral headline-style title |
| type | string | one of the six event types |
| severity | string | Critical / High / Medium |
| confidence | int | blended model + corroboration score |
| region_code | string | `ME-01`, `IP-04`, `EE-02`, `AF-07`, `AF-03`, or `OTHER` |
| countries | JSON list | up to 4 |
| summary | text | facts drawn only from headlines |
| signals | JSON list | evidence notes, including "N articles from M outlets" |
| sources | JSON list | `{title, url, domain, country}` per source article |
| created_at | timestamptz | indexed |

**`narrative_analyses`**: `event_id` (unique FK), `divergence`, `narratives` (JSON), `framing` (JSON), `propaganda` (JSON), `created_at`.

**`claim_checks`**: `claim`, `status`, `reliability`, `verdict`, `supporting` (JSON), `contradicting` (JSON), `created_at`.

**`reports`**: `type`, `content`, `created_at`.

---

## API Reference

Interactive documentation is served by FastAPI at `http://localhost:8000/docs`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Liveness check |
| GET | `/api/events` | List events. Query: `severity`, `type`, `hours` (default 72), `limit` (default 50) |
| GET | `/api/events/stats` | Counts for the last 24h: total, critical, high, average confidence, countries affected |
| GET | `/api/events/{id}` | Single event |
| POST | `/api/events/refresh` | Start a news pull in the background (`started` or `already_running`) |
| GET | `/api/events/ingest-status` | `running`, `last_started`, `last_finished`, `last_status`, `last_new_events`, `interval_min` |
| GET | `/api/intelligence/summary` | Threat level, risk scores, 24h stats, latest events |
| GET | `/api/intelligence/risk-map` | Per-layer, per-region risk rows (name, code, lat, lng, risk, delta, severity, radius) |
| GET | `/api/impact/scores` | Trade, energy, economic scores with 24h delta, and overall |
| GET | `/api/narrative` | Stored narrative analyses |
| POST | `/api/narrative/{event_id}` | Generate (or regenerate) a narrative analysis for an event |
| POST | `/api/reality-bot/verify` | Body: `{"claim": "..."}` (8-500 characters) |
| GET | `/api/reality-bot/history` | Recent claim checks |
| POST | `/api/copilot/chat` | Body: `{"messages": [{"role": "user", "text": "..."}]}` |
| POST | `/api/reports/generate` | Body: `{"type": "ceo" \| "risk" \| "supply" \| "energy"}` |
| GET | `/api/reports` | Recent reports |
| GET | `/api/reports/{id}/pdf` | Download a report as PDF |

**Example event (illustrative)**

```json
{
  "id": 42,
  "title": "Shipping disruption reported near a major strait",
  "type": "Port Closure",
  "severity": "High",
  "confidence": 84,
  "region_code": "AF-07",
  "countries": ["Yemen", "Saudi Arabia"],
  "summary": "Multiple outlets report vessels rerouting after an attack on a commercial ship.",
  "signals": ["Rerouting reported by several outlets", "6 articles from 5 outlets"],
  "sources": [{"title": "...", "url": "https://...", "domain": "example.com", "country": "US"}],
  "time": "12 minutes ago",
  "created_at": "2026-12-02T09:30:00+00:00"
}
```

---

## Frontend Pages

| Page | Route | Highlights |
|---|---|---|
| **Intelligence (Dashboard)** | `/` | Trade, Energy and Economic risk gauges; threat posture; key developments; active events; region hotspots; scrolling raw feed ticker; Refresh Now |
| **Event Detection** | `/events` | Filterable event list, live stats, detail panel with AI classification, confidence, countries, detection signals and source article links |
| **Risk Map** | `/map` | Layer switcher (Conflict, Sanctions, Trade, Energy, Cyber); concentric risk rings per theater; tooltips with index and 24h delta; telemetry cards |
| **Narrative Intel** | `/narrative` | Event selector with divergence scores; per-perspective framing; key framing differences; propaganda indicators; "Analyze an event" panel |
| **Reality Bot** | `/reality-bot` | Claim submission; reliability meter; AI verdict; supporting vs contradicting evidence; verification history |
| **Copilot** | `/copilot` | Chat grounded in live events; suggestion chips; Enter-to-send; typing indicator |
| **Reports** | `/reports` | Four report types; generate, regenerate, copy and export as PDF |
| **Sidebar** | all pages | Live threat level, event count, data sources, last sync, auto-refresh interval, API-offline indicator, Refresh Now |

Every page has loading, empty and API-offline states.

---

## Live Refresh Mechanism

1. **Scheduled:** the backend runs an ingestion job every `INGEST_INTERVAL_MIN` minutes (default 20; 15 is recommended as a floor, since GDELT throttles aggressive clients).
2. **Manual:** the **Refresh Now** button (Sidebar, Dashboard, Events) calls `POST /api/events/refresh`. If a pull is already running, the request is ignored safely.
3. **Status polling:** the frontend polls `/api/events/ingest-status` every 30 seconds, and every 3 seconds while a pull is running.
4. **Automatic UI update:** when `last_finished` changes, React Query invalidates every other query, so all pages refetch without a reload. This works for scheduled and manual pulls alike.
5. **Concurrency safety:** a lock ensures only one ingestion runs at a time.

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 20+
- PostgreSQL 14+
- An API key for **OpenAI** or **Google Gemini** (with available quota or credits)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/geopulse.git
cd geopulse
```

### 2. Create the database
```sql
CREATE DATABASE geopulsedb;
```

### 3. Configure environment variables
Create a `.env` file in the repository root (the backend also accepts `backend/.env`):

```env
# Database
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/geopulsedb

# LLM provider: "openai" or "gemini"
LLM_PROVIDER=openai
OPENAI_API_KEY=your-openai-key
OPENAI_MODEL=gpt-4o-mini

# To use Gemini instead:
# LLM_PROVIDER=gemini
# GEMINI_API_KEY=your-gemini-key
# LLM_MODEL=<exact model id copied from Google AI Studio>

# Ingestion
INGEST_INTERVAL_MIN=15
INGEST_ON_STARTUP=true
GDELT_TIMESPAN=24h
FRONTEND_ORIGINS=http://localhost:5173
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
# Optional, only if your tile provider requires a key
VITE_CARTO_KEY=
```

### 4. Run the backend
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload
```

Tables are created on first start. Open `http://localhost:8000/docs` to confirm the API is up.

### 5. Run the frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### 6. Load live data
Click **REFRESH NOW**. The first pull takes roughly 1-5 minutes (GDELT is rate limited, so queries are spaced out). Watch the backend terminal for `ingestion done: N new events`; the dashboard fills in automatically.

> **Tip:** while testing ingestion, run `uvicorn main:app` without `--reload` and set `INGEST_ON_STARTUP=false`. Every auto-reload otherwise triggers another pull and makes GDELT throttling worse.

### 7. Sanity-test the LLM connection (optional)
```bash
cd backend
python -c "from services import llm; print(llm.chat_json('Return JSON {\"ok\": true}', 'hi'))"
```

---

## Configuration Reference

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | required | PostgreSQL connection string |
| `LLM_PROVIDER` | `openai` | `openai` or `gemini` |
| `LLM_MODEL` | none | Explicit model name; required for Gemini, overrides `OPENAI_MODEL` |
| `OPENAI_API_KEY` | empty | Key for the OpenAI provider |
| `OPENAI_MODEL` | `gpt-4o-mini` | Default OpenAI model |
| `GEMINI_API_KEY` | empty | Key for the Gemini provider |
| `FRONTEND_ORIGINS` | `http://localhost:5173` | Comma-separated CORS allowlist |
| `INGEST_INTERVAL_MIN` | `20` | Minutes between scheduled news pulls |
| `INGEST_ON_STARTUP` | `true` | Run a pull when the server starts |
| `GDELT_TIMESPAN` | `24h` | Look-back window for the scheduled pull |
| `VITE_API_URL` | `http://localhost:8000` | Backend base URL for the frontend |
| `VITE_CARTO_KEY` | empty | Optional basemap tile key |

---

## Design Decisions and Guardrails

- **Grounding first.** Events must cite source headlines; Reality Bot, Narrative and Copilot answer only from data placed in the prompt. Where evidence is missing the system says so instead of guessing.
- **Deterministic scoring.** Risk indices use a transparent formula rather than asking a model to "rate" risk, so results are reproducible and explainable.
- **Corroboration-weighted confidence.** Confidence blends the model's own estimate with the number of independent outlets reporting the event.
- **Deduplication across runs.** The classification prompt receives the list of already-tracked events so repeated pulls do not create duplicates.
- **Polite data collection.** The GDELT client enforces a minimum gap between requests and backs off on HTTP 429.
- **Provider-agnostic LLM layer.** One client works with OpenAI or Gemini via an OpenAI-compatible endpoint; if a provider rejects JSON mode, the client retries with tolerant JSON parsing.
- **Safe rendering.** Copilot output is HTML-escaped before bold and bullet formatting is applied.
- **Status-driven UI refresh.** The frontend reacts to a real backend completion signal rather than blind timers, so every page updates exactly when new data lands.
- **Honest labelling.** Model-derived values (confidence, divergence, reliability, risk index) are labelled as AI-estimated in the interface.

---

## Known Limitations

- **Headlines, not full articles.** Classification, narrative analysis and fact-checking use titles and outlet metadata only, so nuance is limited.
- **Estimates, not measurements.** Risk indices, divergence and reliability are model-assisted estimates. No shipping, market or satellite feeds are integrated.
- **Single news source.** GDELT is free but rate limited and occasionally slow or unavailable; coverage per pull can be partial.
- **Five mapped theaters.** Events elsewhere appear in feeds but not on the map or hotspots.
- **No authentication.** API endpoints are open; deploy behind a gateway before exposing publicly.
- **No migrations.** Tables are created with `create_all`; schema changes to existing tables require manual migration or recreation.
- **LLM variability.** Outputs can vary between runs and depend on provider quota and availability.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `No module named 'apscheduler'` | Virtual environment not active | Activate `venv`, then `pip install -r requirements.txt` |
| `DATABASE_URL` field required | `.env` not found | Place `.env` in the repo root or `backend/`; run uvicorn from `backend/` |
| `insufficient_quota` / 429 from OpenAI | No credits on the account | Add billing credits, or switch to `LLM_PROVIDER=gemini` |
| GDELT 429 / timeouts | Rate limiting or network throttling | Wait, disable `--reload`, set `INGEST_ON_STARTUP=false`, press Refresh Now once |
| `column ... does not exist` | Old table with the same name exists | Recreate tables: `python -c "from database import engine, Base; import models.db_models; Base.metadata.drop_all(engine); Base.metadata.create_all(engine)"` |
| Frontend shows "API offline" | Backend not running or wrong URL | Start uvicorn; check `VITE_API_URL`; restart Vite after editing `.env` |
| Empty dashboard | No successful pull yet | Click Refresh Now and check backend logs |

---

## Roadmap

- Alembic database migrations
- Additional news sources (RSS, GNews, NewsAPI) with source-level reliability weighting
- Full-article extraction for deeper classification
- Retrieval (vector search) for Copilot over historical events
- WebSocket or server-sent events instead of status polling
- User accounts, saved watchlists and alerting (email / Slack)
- Evaluation suite: labelled sample set to measure classification quality
- Docker Compose for one-command setup
- Automated tests (unit tests for the risk engine, API tests, UI smoke tests)
- Expanded region coverage and region auto-discovery

---

## Security Notes

- Keep `.env` out of version control (add it to `.gitignore`). Never commit API keys or database passwords.
- Rotate any key that has been shared or exposed.
- Restrict `FRONTEND_ORIGINS` to your real frontend origins in production.
- Add authentication and rate limiting before public deployment.

---

## Screenshots

<!-- Add images to docs/screenshots/ and keep these file names -->

| Dashboard | Risk Map |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Risk Map](docs/screenshots/risk-map.png) |

| Event Detection | Narrative Intelligence |
|---|---|
| ![Events](docs/screenshots/events.png) | ![Narrative](docs/screenshots/narrative.png) |

| Reality Bot | Copilot and Reports |
|---|---|
| ![Reality Bot](docs/screenshots/reality-bot.png) | ![Copilot](docs/screenshots/copilot.png) |

---

## Author and License

**Sarim Kazmi**: Final-year AI & Data Science Engineering student building full-stack AI and ML applications.

- GitHub: [add link]
- LinkedIn: [add link]

Released under the **MIT License**.

# GeoPulse Foundry: Demo Guide

A complete script, checklist and Q&A prep for presenting GeoPulse Foundry live. Total runtime: **about 8 minutes**, plus Q&A.

---

## 1. Demo Goal

By the end of the demo, the audience should understand four things:

1. **The problem:** geopolitical events hit business operations, but the signal is buried in scattered headlines.
2. **The solution:** GeoPulse turns live news into structured, source-cited events, quantified risk, explained narratives and ready-to-send reports.
3. **The trust model:** everything is grounded in real articles, and every estimate is labelled.
4. **The engineering:** a real full-stack system with scheduled ingestion, a deterministic risk engine and specialised AI agents.

---

## 2. Demo at a Glance

| # | Segment | Page | Time | Key message |
|---|---|---|---|---|
| 0 | Opening pitch | n/a | 0:30 | Problem and one-line solution |
| 1 | Command view | Dashboard | 1:00 | One screen of live risk posture |
| 2 | Live pipeline | Refresh Now + terminal | 1:00 | News to events, automatically |
| 3 | Event drill-down | Event Detection | 1:00 | Classified, confidence-scored, source-cited |
| 4 | Spatial risk | Risk Map | 1:00 | Five threat layers, 24h change |
| 5 | Framing analysis | Narrative Intel | 0:45 | Same event, different stories |
| 6 | Fact-check | Reality Bot | 1:15 | Claims verified against real coverage |
| 7 | Ask the analyst | Copilot | 1:00 | Grounded answers, no invented stats |
| 8 | Deliverable | Reports | 0:45 | Boardroom-ready brief, PDF export |
| 9 | Close | Slides or README | 0:30 | Architecture, limits, roadmap |

---

## 3. Pre-Demo Checklist

### T minus 1 day
- [ ] Confirm LLM provider has available credits/quota (an empty balance is the most common failure).
- [ ] Run the full flow once end to end on the demo machine.
- [ ] Record a **backup screen recording** (3-5 minutes) of a successful run.
- [ ] Take screenshots of each page.

### T minus 30 minutes
- [ ] PostgreSQL service is running and `geopulsedb` exists.
- [ ] `.env` contains valid keys; LLM sanity test passes:
  ```bash
  cd backend
  python -c "from services import llm; print(llm.chat_json('Return JSON {\"ok\": true}', 'hi'))"
  ```
- [ ] Start the backend **without `--reload`**:
  ```bash
  cd backend
  venv\Scripts\activate
  uvicorn main:app
  ```
- [ ] Start the frontend: `cd frontend && npm run dev`.
- [ ] Open `http://localhost:8000/docs` and confirm `GET /api/health` returns `ok`.

### T minus 15 minutes (pre-warm)
- [ ] Click **REFRESH NOW** once and wait for `ingestion done: N new events` in the backend terminal.
- [ ] Confirm the Dashboard shows events, non-trivial risk numbers and a threat level.
- [ ] Open the Narrative page and confirm at least one analysis exists; if not, use **Analyze an event**.
- [ ] Generate a **CEO Brief** on the Reports page so one is already stored.
- [ ] Run one Reality Bot check so the history is not empty.

### Presentation setup
- [ ] Browser zoom 90-100%, full screen, notifications off.
- [ ] Tabs in order: Dashboard, Events, Risk Map, Narrative, Reality Bot, Copilot, Reports, API docs (`/docs`), backend terminal.
- [ ] Backup video and screenshots one click away.

---

## 3b. Quick Environment Reference

| Service | URL |
|---|---|
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:8000` |
| Interactive API docs | `http://localhost:8000/docs` |
| Ingest status | `http://localhost:8000/api/events/ingest-status` |

---

## 4. Full Demo Script

### 0. Opening pitch (0:30)

> "Executives find out about sanctions, naval standoffs, cyberattacks and port closures from scattered headlines, usually late, with no structure and no link to business impact. GeoPulse Foundry is an automated analyst desk: it ingests live news, turns it into structured events, quantifies regional risk, explains how different countries frame the story, fact-checks claims, and writes the briefing for you."

### 1. Dashboard: the command view (1:00)

**Show:** open `/`.

**Point out, left to right:**
- Threat posture indicator at the top and in the sidebar.
- Trade, Energy and Economic risk gauges.
- Key Developments and Active Events with severity, type and region.
- Region Hotspots and the scrolling Raw Feed ticker.

**Say:**
> "This is one screen for the current posture. Every number here is computed from events stored in our database, which come from real articles. The risk gauges come from a deterministic formula combining severity, confidence and recency, so they are reproducible."

### 2. Live pipeline (1:00)

**Do:** click **REFRESH NOW**. The button shows "UPDATING…". Switch briefly to the backend terminal, then back.

**Say:**
> "A scheduler already does this every 15 minutes; this button triggers it on demand. The backend queries the GDELT news API across five themes (military, sanctions, cyber, shipping, energy), de-duplicates headlines, and the Event Detection Agent groups them into distinct events. When it finishes, the frontend detects the completion signal and every page refreshes by itself."

**If the pull is slow:** explain that GDELT is rate limited, so the pipeline spaces its requests and backs off politely. Move on and return to the dashboard at the end.

### 3. Event Detection: drill-down (1:00)

**Do:** open `/events`, select a Critical or High event.

**Point out:**
- AI classification: type, severity, confidence.
- Countries involved and detection signals ("N articles from M outlets").
- **Source Articles:** click one link to show the original report.

**Say:**
> "Every event is grounded: if the model can't point to source headlines, the event is rejected. Confidence is half the model's estimate and half corroboration, meaning how many independent outlets reported it."

### 4. Risk Map (1:00)

**Do:** open `/map`; switch layers Conflict, then Energy, then Cyber; hover a theater.

**Say:**
> "Five threat layers across five theaters. The index uses a 48-hour half-life, so older events fade and fresh escalation shows up quickly. The tooltip shows the 0-100 index and the 24-hour change."

### 5. Narrative Intelligence (0:45)

**Do:** open `/narrative`, select an analysis.

**Point out:** perspective cards, divergence meter, key framing differences, propaganda indicators.

**Say:**
> "The Narrative Agent compares how outlets from different countries frame the same event. It works only from the headlines, so it flags loaded language only when it's visible and says nothing otherwise. The divergence score is an AI estimate."

**If no analysis exists:** use **Analyze an event** on any listed event (takes a few seconds).

### 6. Reality Bot (1:15)

**Do:** submit two claims based on the top event currently on screen.

- **Claim A (reasonable):** a statement matching an event you just showed, e.g. "Shipping through [the region on screen] is being disrupted by attacks."
- **Claim B (exaggerated):** an absolute version, e.g. "[The same route] is completely closed to all commercial vessels."

**Point out:** status badge, reliability meter, AI verdict, supporting vs contradicting evidence.

**Say:**
> "Reality Bot searches the last seven days of coverage and judges the claim only against what it found. Missing evidence means 'Unverified', never 'False'. 'False' requires headlines that directly contradict the claim. That rule prevents the model from confidently debunking things it simply can't see."

### 7. Copilot (1:00)

**Ask, in order:**
1. "What are the main risks right now?"
2. "Which sectors should a manufacturer watch this week?"
3. "Summarize developments related to energy."

**Say:**
> "The copilot receives the current events and risk indices in its prompt. If the data doesn't cover a question, it says so and labels general knowledge as such."

### 8. Reports (0:45)

**Do:** open `/reports`, select **CEO Brief**, show the pre-generated report (or click GENERATE/REGENERATE, about 20-40 seconds), then **EXPORT PDF**.

**Say:**
> "Four report types, generated from live data with estimates explicitly labelled, exportable as PDF for a board pack."

### 9. Close (0:30)

> "Under the hood: a FastAPI backend with PostgreSQL, a scheduled ingestion pipeline, a deterministic risk engine and specialised AI agents, behind a React dashboard. It's honest about its limits: it analyses headlines rather than full articles, and its scores are estimates. Next steps are full-text extraction, more sources, alerts and evaluation against a labelled dataset."

---

## 5. Architecture Talking Points (for a slide or diagram)

```
GDELT news API ──► Ingestion (scheduler / Refresh Now)
                        │
                        ▼
              Event Detection Agent (LLM) ──► PostgreSQL
                        │                         │
              Narrative Agent (top events)        ├──► Risk Engine (deterministic) ──► Dashboard / Risk Map
                                                  ├──► Copilot Agent
                                                  └──► Report Agent ──► PDF
              Reality Bot ◄── GDELT (claim keywords, 7-day window)
```

Key points to mention:
- One LLM client, switchable between OpenAI and Gemini via config.
- Ingestion is idempotent in spirit: already-tracked events are passed to the model so it doesn't re-create them.
- The UI refresh is driven by a backend completion signal, not blind timers.

---

## 6. Q&A Preparation

**Q: Is this actually "agentic"?**
A: It's a set of specialised, single-purpose agents with defined inputs, outputs and guardrails, orchestrated by a scheduler and API. They are not open-ended autonomous loops, which is a deliberate choice for predictability and auditability.

**Q: How do you stop the AI from hallucinating?**
A: Events must cite source headlines or they are discarded; prompts restrict the model to the supplied data and forbid invented figures; the fact-checker treats missing evidence as "Unverified"; confidence blends the model's estimate with independent-outlet corroboration; and model-derived scores are labelled as estimates.

**Q: How is the risk score calculated?**
A: Deterministically. Each event contributes severity weight x confidence x a 48-hour half-life decay over a 7-day window. The sum is squashed to 0-100 with `1 - exp(-sum/k)`. No LLM is involved in that step.

**Q: How accurate is the classification?**
A: It hasn't been benchmarked against a labelled dataset yet; that's on the roadmap. The current safeguards are grounding, corroboration-weighted confidence and transparent sources the user can click.

**Q: Why GDELT?**
A: It's free, global, near-real-time and multilingual, which suits a prototype. The trade-offs are rate limits and headline-only data, so adding RSS or a commercial news API is planned.

**Q: Can the Narrative Agent really detect propaganda?**
A: Not definitively. It flags loaded or coordinated-looking language only when visible in the sampled headlines, and returns an empty list otherwise. Treat it as a prompt for human review.

**Q: What if the LLM or GDELT is down?**
A: The API and stored data keep working; ingestion and AI features fail gracefully with visible errors, and the UI shows offline or empty states rather than stale mock data.

**Q: Does it scale?**
A: The current design is a single-node prototype. For scale: managed Postgres, a task queue for ingestion and generation, caching, and server-sent events instead of polling.

**Q: What about security?**
A: Secrets live in `.env`, CORS is allow-listed, and model output is HTML-escaped. Authentication and rate limiting are required before public deployment.

**Q: What would you build next?**
A: Full-article extraction, additional sources, alerting, a vector-search memory for the copilot, an evaluation set, Docker packaging and tests.

---

## 7. Failure Playbook

| Symptom | What to do on stage |
|---|---|
| Refresh seems stuck | Explain GDELT rate limiting; continue with pre-warmed data; return later |
| LLM error on Copilot / Reports | Show the pre-generated report and the backup recording; mention quota as the usual cause |
| Dashboard empty | Check backend logs; if no data, switch to the backup recording |
| "API OFFLINE" in sidebar | Confirm uvicorn is running; restart without `--reload` |
| Map tiles missing | Network issue; data circles and tooltips still work, continue |
| Slow report generation | Use the pre-generated report; explain generation takes 20-40 seconds |

**Rule of thumb:** never wait silently. If something is slow, narrate what the system is doing at that moment.

---

## 8. Useful Commands During the Demo

```bash
# Ingestion status (shows last run result)
curl http://localhost:8000/api/events/ingest-status

# Latest events
curl "http://localhost:8000/api/events?limit=5"

# Trigger a pull manually
curl -X POST http://localhost:8000/api/events/refresh

# Risk scores
curl http://localhost:8000/api/impact/scores
```

---

## 9. After the Demo

- Share the repository link and README.
- Offer a walkthrough of the risk-scoring methodology or the agent prompts.
- Collect feedback on which agents and pages were most valuable.

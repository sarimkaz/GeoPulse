import logging
import threading
from datetime import datetime, timedelta, timezone

from sqlalchemy import desc, select

from config import settings
from database import SessionLocal
from models.db_models import Event
from services import gdelt, llm
from services.analysis import generate_narrative
from services.risk import LAYER_OF_TYPE, REGIONS

log = logging.getLogger("ingestion")
_lock = threading.Lock()

STATUS = {
    "running": False,
    "last_started": None,
    "last_finished": None,
    "last_status": None,
    "last_new_events": 0,
}


def _now():
    return datetime.now(timezone.utc).isoformat()


def get_status():
    return dict(STATUS)


def mark_queued():
    """Called by the API the moment a manual refresh is requested."""
    STATUS["running"] = True

EVENT_TYPES = list(LAYER_OF_TYPE.keys())
SEVERITIES = ["Critical", "High", "Medium"]

QUERIES = [
    '(navy OR military OR missile OR airstrike OR troops) sourcelang:english',
    '(sanctions OR embargo OR "export controls") sourcelang:english',
    '(cyberattack OR ransomware OR hackers) (government OR infrastructure) sourcelang:english',
    '(shipping OR tanker OR port OR strait) (attack OR closure OR blockade OR disruption) sourcelang:english',
    '(oil OR gas OR pipeline OR refinery) (supply OR disruption OR attack) sourcelang:english',
]

SYSTEM = f"""You are a geopolitical risk analyst. From the numbered news headlines, identify distinct, significant geopolitical events.
Skip anything already listed under ALREADY TRACKED EVENTS, routine news, opinion and sports.
Return JSON: {{"events": [ ... ]}} where each event has:
- title: neutral, max 120 chars
- type: one of {EVENT_TYPES}
- severity: one of {SEVERITIES}
- confidence: integer 50-99, how well the headlines corroborate the event
- region_code: one of {list(REGIONS.keys())} or "OTHER"
- countries: up to 4 countries involved
- summary: 1-2 sentences using ONLY facts present in the headlines
- signals: up to 2 short evidence notes derived from the headlines (no invented numbers)
- source_indices: the headline numbers that report this event
Never invent figures, quotes or details that are not in the headlines. Return at most 8 events."""


def _extract(headlines, known_titles):
    listing = "\n".join(f"[{i}] ({h['domain']}) {h['title']}" for i, h in enumerate(headlines))
    known = "\n".join(f"- {t}" for t in known_titles) or "(none)"
    data = llm.chat_json(SYSTEM, f"ALREADY TRACKED EVENTS:\n{known}\n\nHEADLINES:\n{listing}")
    return data.get("events", [])


def _save(db, ev, headlines):
    if ev.get("type") not in EVENT_TYPES:
        raise ValueError("bad type")
    idxs = [i for i in ev.get("source_indices", []) if isinstance(i, int) and 0 <= i < len(headlines)]
    if not idxs:
        raise ValueError("event has no source headlines")  # every event must be grounded
    sources = [{k: headlines[i][k] for k in ("title", "url", "domain", "country")} for i in idxs[:8]]
    outlets = len({s["domain"] for s in sources})
    # confidence = half model estimate, half corroboration (number of distinct outlets)
    llm_conf = max(50, min(99, int(ev.get("confidence", 60))))
    confidence = round(0.5 * llm_conf + 0.5 * min(95, 50 + 9 * outlets))
    signals = [str(s)[:90] for s in (ev.get("signals") or [])][:2]
    signals.append(f"{len(idxs)} articles from {outlets} outlets")
    region = ev.get("region_code") if ev.get("region_code") in REGIONS else "OTHER"
    e = Event(
        title=str(ev["title"])[:300],
        type=ev["type"],
        severity=ev.get("severity") if ev.get("severity") in SEVERITIES else "Medium",
        confidence=confidence,
        region_code=region,
        countries=[str(c) for c in (ev.get("countries") or [])][:4],
        summary=str(ev.get("summary", "")),
        signals=signals,
        sources=sources,
    )
    db.add(e)
    db.flush()
    return e


def _run(db):
    raw = gdelt.fetch_many(QUERIES, settings.GDELT_TIMESPAN)
    seen, headlines = set(), []
    for a in raw:
        key = a["title"].lower()
        if key in seen:
            continue
        seen.add(key)
        headlines.append(a)
    headlines = headlines[:100]
    if not headlines:
        return {"status": "no_articles", "new_events": 0}

    since = datetime.now(timezone.utc) - timedelta(hours=48)
    known = [t for (t,) in db.execute(
        select(Event.title).where(Event.created_at >= since).order_by(desc(Event.created_at)).limit(40)
    )]
    created = []
    for ev in _extract(headlines, known):
        try:
            created.append(_save(db, ev, headlines))
        except Exception:
            log.exception("skipping malformed event")
    db.commit()

    for e in sorted(created, key=lambda x: SEVERITIES.index(x.severity))[:2]:
        try:
            generate_narrative(db, e)
        except Exception:
            log.exception("narrative generation failed")
            db.rollback()
    log.info("ingestion done: %d new events", len(created))
    return {"status": "ok", "new_events": len(created)}


def run_ingestion():
    if not _lock.acquire(blocking=False):
        return {"status": "busy", "new_events": 0}
    STATUS.update(running=True, last_started=_now())
    result = {"status": "error", "new_events": 0}
    db = SessionLocal()
    try:
        result = _run(db)
        return result
    except Exception:
        log.exception("ingestion failed")
        db.rollback()
        return result
    finally:
        db.close()
        STATUS.update(running=False, last_finished=_now(),
                      last_status=result["status"], last_new_events=result["new_events"])
        _lock.release()

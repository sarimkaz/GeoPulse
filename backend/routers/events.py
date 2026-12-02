from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from database import get_db
from models.db_models import Event
from config import settings
from services.ingestion import get_status, mark_queued, run_ingestion
from services.serializers import event_to_dict

router = APIRouter(prefix="/api/events", tags=["events"])


@router.get("")
def list_events(severity: Optional[str] = None, type: Optional[str] = None,
                hours: int = 72, limit: int = 50, db: Session = Depends(get_db)):
    q = select(Event).where(Event.created_at >= datetime.now(timezone.utc) - timedelta(hours=hours))
    if severity:
        q = q.where(Event.severity == severity)
    if type:
        q = q.where(Event.type == type)
    rows = db.scalars(q.order_by(desc(Event.created_at)).limit(limit)).all()
    return [event_to_dict(e) for e in rows]


@router.get("/stats")
def stats(hours: int = 24, db: Session = Depends(get_db)):
    rows = db.scalars(select(Event).where(
        Event.created_at >= datetime.now(timezone.utc) - timedelta(hours=hours))).all()
    return {
        "total": len(rows),
        "critical": sum(e.severity == "Critical" for e in rows),
        "high": sum(e.severity == "High" for e in rows),
        "avg_confidence": round(sum(e.confidence for e in rows) / len(rows)) if rows else 0,
        "countries_affected": len({c for e in rows for c in (e.countries or [])}),
    }


@router.post("/refresh")
def refresh(background: BackgroundTasks):
    if get_status()["running"]:
        return {"status": "already_running"}
    mark_queued()
    background.add_task(run_ingestion)
    return {"status": "started"}


@router.get("/ingest-status")
def ingest_status():
    return {**get_status(), "interval_min": settings.INGEST_INTERVAL_MIN}


@router.get("/{event_id}")
def get_event(event_id: int, db: Session = Depends(get_db)):
    e = db.get(Event, event_id)
    if not e:
        raise HTTPException(404, "Event not found")
    return event_to_dict(e)

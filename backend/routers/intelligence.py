from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from database import get_db
from models.db_models import Event
from services.risk import risk_map, risk_scores, threat_level
from services.serializers import event_to_dict

router = APIRouter(prefix="/api/intelligence", tags=["intelligence"])


def _recent(db, hours):
    return db.scalars(select(Event).where(
        Event.created_at >= datetime.now(timezone.utc) - timedelta(hours=hours)
    ).order_by(desc(Event.created_at))).all()


@router.get("/summary")
def summary(db: Session = Depends(get_db)):
    day = _recent(db, 24)
    week = _recent(db, 24 * 8)
    scores = risk_scores(week)
    return {
        "threat_level": threat_level(scores["overall"]),
        "risk_scores": scores,
        "stats": {
            "events_24h": len(day),
            "critical": sum(e.severity == "Critical" for e in day),
            "high": sum(e.severity == "High" for e in day),
            "avg_confidence": round(sum(e.confidence for e in day) / len(day)) if day else 0,
            "countries_affected": len({c for e in day for c in (e.countries or [])}),
            "data_sources": len({s.get("domain") for e in day for s in (e.sources or [])}),
        },
        "latest_events": [event_to_dict(e) for e in day[:8]],
        "last_sync": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/risk-map")
def get_risk_map(db: Session = Depends(get_db)):
    return risk_map(_recent(db, 24 * 8))

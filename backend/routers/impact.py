from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.db_models import Event
from services.risk import risk_scores

router = APIRouter(prefix="/api/impact", tags=["impact"])


@router.get("/scores")
def scores(db: Session = Depends(get_db)):
    events = db.scalars(select(Event).where(
        Event.created_at >= datetime.now(timezone.utc) - timedelta(days=8))).all()
    return risk_scores(events)

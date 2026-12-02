from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from database import get_db
from models.db_models import Event, NarrativeAnalysis
from services.analysis import generate_narrative

router = APIRouter(prefix="/api/narrative", tags=["narrative"])


def _out(n, e):
    return {"id": e.id, "event": e.title, "divergence": n.divergence,
            "narratives": n.narratives, "framing": n.framing, "propaganda": n.propaganda}


@router.get("")
def list_narratives(limit: int = 10, db: Session = Depends(get_db)):
    rows = db.execute(
        select(NarrativeAnalysis, Event).join(Event, Event.id == NarrativeAnalysis.event_id)
        .order_by(desc(NarrativeAnalysis.created_at)).limit(limit)
    ).all()
    return [_out(n, e) for n, e in rows]


@router.post("/{event_id}")
def analyze(event_id: int, db: Session = Depends(get_db)):
    e = db.get(Event, event_id)
    if not e:
        raise HTTPException(404, "Event not found")
    return _out(generate_narrative(db, e), e)

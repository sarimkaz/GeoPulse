from datetime import datetime, timedelta, timezone
from typing import List

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from database import get_db
from models.db_models import Event
from services import llm
from services.risk import risk_scores
from services.serializers import time_ago

router = APIRouter(prefix="/api/copilot", tags=["copilot"])

SYSTEM = """You are a strategic geopolitical intelligence copilot for business leaders.
Ground every answer in the CURRENT EVENT DATA below. If the data does not cover the question, say so and answer
from general knowledge while labelling it as such. Do not invent statistics, prices or percentages.
Formatting: the UI renders only **bold**, "•" bullets and these severity markers: 🔴 🟠 🟡 🟢. Do NOT use markdown
tables, headings or code blocks. Be concise and structured: assessment, impact, recommended actions.

CURRENT EVENT DATA (last 72h):
{events}

RISK INDICES (model-estimated, 0-100): {scores}"""


class Msg(BaseModel):
    role: str
    text: str


class ChatIn(BaseModel):
    messages: List[Msg]


@router.post("/chat")
def chat(body: ChatIn, db: Session = Depends(get_db)):
    since = datetime.now(timezone.utc) - timedelta(hours=72)
    events = db.scalars(select(Event).where(Event.created_at >= since)
                        .order_by(desc(Event.created_at)).limit(25)).all()
    ev_text = "\n".join(
        f"- [{e.severity}] {e.title} ({e.type}; {', '.join(e.countries or [])}; {time_ago(e.created_at)}): {e.summary}"
        for e in events) or "(no events tracked yet)"
    week = db.scalars(select(Event).where(Event.created_at >= datetime.now(timezone.utc) - timedelta(days=8))).all()
    scores = risk_scores(week)
    history = [{"role": "assistant" if m.role == "assistant" else "user", "content": m.text}
               for m in body.messages[-10:]]
    text = llm.chat_text(SYSTEM.format(events=ev_text, scores={k: (v["score"] if isinstance(v, dict) else v) for k, v in scores.items()}), history)
    return {"text": text, "time": "just now"}

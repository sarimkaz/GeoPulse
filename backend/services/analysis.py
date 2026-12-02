from sqlalchemy import select

from models.db_models import NarrativeAnalysis
from services import llm

NARRATIVE_SYSTEM = """You compare how different news outlets frame one geopolitical event.
Use ONLY the headlines provided (country shown in brackets is the outlet's country).
Group outlets into 2-4 perspectives (e.g. by country or bloc) and summarise each group's framing in 1-2 sentences.
Return JSON:
{"divergence": int 0-100 (how differently the groups frame it; if headlines are all from similar outlets, keep it low),
 "narratives": {"<perspective label>": "<framing summary>"},
 "framing": ["<short key framing difference>", ... up to 4],
 "propaganda": ["<indicator clearly visible in the headlines>", ...]}
"propaganda" must be [] unless the headlines themselves show loaded or coordinated language.
Do not invent quotes, statistics or outlets that are not in the headlines."""


def generate_narrative(db, event):
    listing = "\n".join(
        f"- {s.get('domain')} [{s.get('country') or '?'}]: {s.get('title')}" for s in (event.sources or [])
    )
    data = llm.chat_json(NARRATIVE_SYSTEM, f"EVENT: {event.title}\n{event.summary}\n\nHEADLINES:\n{listing}")
    row = db.scalar(select(NarrativeAnalysis).where(NarrativeAnalysis.event_id == event.id))
    if row is None:
        row = NarrativeAnalysis(event_id=event.id)
        db.add(row)
    row.divergence = max(0, min(100, int(data.get("divergence", 0))))
    row.narratives = {str(k): str(v) for k, v in (data.get("narratives") or {}).items()}
    row.framing = [str(x) for x in (data.get("framing") or [])][:4]
    row.propaganda = [str(x) for x in (data.get("propaganda") or [])][:4]
    db.commit()
    return row

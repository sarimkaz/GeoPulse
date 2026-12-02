import re

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from database import get_db
from models.db_models import ClaimCheck
from services import gdelt, llm

router = APIRouter(prefix="/api/reality-bot", tags=["reality-bot"])

VERDICT_SYSTEM = """You fact-check a claim using ONLY the news headlines provided.
Headlines are not full articles, so be conservative. Absence of evidence means "Unverified", not "False".
Use "False" only when headlines directly contradict the claim.
Return JSON: {"status": "Verified" | "Partially Verified" | "Unverified" | "False",
 "reliability": int 0-100 (how well the evidence supports the claim as worded),
 "verdict": "2 sentences",
 "supporting": ["<evidence, with outlet domain in parentheses>", ...up to 4],
 "contradicting": ["<evidence or limitation, with outlet domain>", ...up to 4]}
Never add facts or numbers that are not in the headlines."""


class ClaimIn(BaseModel):
    claim: str = Field(min_length=8, max_length=500)


def _search(keywords):
    clean = [re.sub(r"[^\w\-]", "", k) for k in keywords]
    clean = [k for k in clean if k]
    for n in (4, 2):  # retry with fewer terms if nothing found
        if not clean:
            break
        q = f"{' '.join(clean[:n])} sourcelang:english"
        try:
            arts = gdelt.fetch_articles(q, "7d", 25)
        except Exception:
            raise HTTPException(502, "News search is unavailable right now")
        if arts:
            return arts
    return []


@router.post("/verify")
def verify(body: ClaimIn, db: Session = Depends(get_db)):
    kw = llm.chat_json(
        'Extract 2-4 distinctive single-word search keywords from the claim. Return JSON {"keywords": [...]}.',
        body.claim,
    ).get("keywords", [])
    arts = _search([str(k) for k in kw])
    seen, uniq = set(), []
    for a in arts:
        if a["title"].lower() not in seen:
            seen.add(a["title"].lower())
            uniq.append(a)

    if not uniq:
        data = {"status": "Unverified", "reliability": 20,
                "verdict": "No recent news coverage matching this claim was found, so it could not be verified.",
                "supporting": [], "contradicting": ["No matching coverage in the last 7 days"]}
    else:
        listing = "\n".join(f"- ({a['domain']}) {a['title']}" for a in uniq)
        data = llm.chat_json(VERDICT_SYSTEM, f"CLAIM: {body.claim}\n\nHEADLINES:\n{listing}")

    status = data.get("status") if data.get("status") in ("Verified", "Partially Verified", "Unverified", "False") else "Unverified"
    row = ClaimCheck(
        claim=body.claim, status=status,
        reliability=max(0, min(100, int(data.get("reliability", 0)))),
        verdict=str(data.get("verdict", "")),
        supporting=[str(x) for x in data.get("supporting", [])][:4],
        contradicting=[str(x) for x in data.get("contradicting", [])][:4],
    )
    db.add(row)
    db.commit()
    return _out(row)


def _out(r):
    return {"id": r.id, "claim": r.claim, "status": r.status, "reliability": r.reliability,
            "verdict": r.verdict, "supporting": r.supporting, "contradicting": r.contradicting}


@router.get("/history")
def history(limit: int = 20, db: Session = Depends(get_db)):
    return [_out(r) for r in db.scalars(select(ClaimCheck).order_by(desc(ClaimCheck.created_at)).limit(limit))]

import logging
import threading
from contextlib import asynccontextmanager

from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import models.db_models  # noqa: F401  (registers tables)
from config import settings
from database import Base, engine
from routers import copilot, events, impact, intelligence, narrative, reality_bot, reports
from services.ingestion import run_ingestion

logging.basicConfig(level=logging.INFO)
scheduler = BackgroundScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    scheduler.add_job(run_ingestion, "interval", minutes=settings.INGEST_INTERVAL_MIN,
                      id="ingest", max_instances=1, coalesce=True)
    scheduler.start()
    if settings.INGEST_ON_STARTUP:
        threading.Thread(target=run_ingestion, daemon=True).start()
    yield
    scheduler.shutdown(wait=False)


app = FastAPI(title="GeoPulse Foundry API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.FRONTEND_ORIGINS.split(",")],
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (events, intelligence, impact, narrative, reality_bot, copilot, reports):
    app.include_router(r.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}

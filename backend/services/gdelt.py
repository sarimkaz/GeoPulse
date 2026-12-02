import logging
import time

import requests

log = logging.getLogger("gdelt")
GDELT_URL = "https://api.gdeltproject.org/api/v2/doc/doc"
_MIN_GAP = 8.0  # seconds between requests
_last_call = 0.0
HEADERS = {"User-Agent": "Mozilla/5.0 (GeoPulse research project)"}


def fetch_articles(query: str, timespan: str = "24h", maxrecords: int = 40) -> list[dict]:
    """Returns [{title,url,domain,country}]. Retries with backoff on 429."""
    global _last_call
    params = {
        "query": query,
        "mode": "artlist",
        "format": "json",
        "maxrecords": maxrecords,
        "timespan": timespan,
        "sort": "hybridrel",
    }
    for attempt in range(3):
        wait = _MIN_GAP - (time.time() - _last_call)
        if wait > 0:
            time.sleep(wait)
        _last_call = time.time()
        r = requests.get(GDELT_URL, params=params, headers=HEADERS, timeout=30)
        if r.status_code == 429:
            backoff = 15 * (attempt + 1)
            log.warning("GDELT 429, retrying in %ss (attempt %d/3)", backoff, attempt + 1)
            time.sleep(backoff)
            continue
        r.raise_for_status()
        try:
            data = r.json()
        except ValueError:  # GDELT sends plain-text errors for bad queries
            log.warning("GDELT non-JSON response: %s", r.text[:120])
            return []
        return [
            {
                "title": (a.get("title") or "").strip(),
                "url": a.get("url"),
                "domain": a.get("domain"),
                "country": a.get("sourcecountry"),
            }
            for a in data.get("articles", [])
            if a.get("title")
        ]
    log.warning("GDELT still rate-limiting, skipping query: %s", query)
    return []


def fetch_many(queries: list[str], timespan: str = "24h") -> list[dict]:
    out = []
    for q in queries:
        try:
            out.extend(fetch_articles(q, timespan))
        except Exception:
            log.exception("GDELT query failed: %s", q)
    return out
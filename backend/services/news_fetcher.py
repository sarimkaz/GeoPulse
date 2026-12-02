import httpx
from config import settings
from datetime import datetime, timedelta

NEWSAPI_BASE = "https://newsapi.org/v2"

GEOPOLITICAL_QUERIES = [
    "military conflict", "trade sanctions", "oil supply",
    "shipping disruption", "geopolitical crisis", "port closure",
    "energy disruption", "diplomatic tensions", "cyber attack infrastructure"
]

async def fetch_news_articles(query: str, days_back: int = 1):
    from_date = (datetime.now() - timedelta(days=days_back)).strftime("%Y-%m-%d")
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{NEWSAPI_BASE}/everything", params={
            "q": query,
            "from": from_date,
            "sortBy": "relevancy",
            "language": "en",
            "pageSize": 20,
            "apiKey": settings.NEWS_API_KEY
        })
        data = resp.json()
        return data.get("articles", [])

async def fetch_all_geopolitical_news():
    all_articles = []
    for query in GEOPOLITICAL_QUERIES:
        articles = await fetch_news_articles(query)
        all_articles.extend(articles)
    # Deduplicate by URL
    seen = set()
    unique = []
    for a in all_articles:
        if a["url"] not in seen:
            seen.add(a["url"])
            unique.append(a)
    return unique
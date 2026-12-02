from openai import OpenAI
from config import settings
import json

client = OpenAI(api_key=settings.OPENAI_API_KEY)

EVENT_TYPES = ["Military Action", "Port Closure", "Trade Restriction", 
               "Sanctions", "Cyber Attack", "Diplomatic Escalation", "Energy Disruption"]

def detect_events_from_articles(articles: list[dict]) -> list[dict]:
    content = "\n\n".join([
        f"Title: {a['title']}\nContent: {(a.get('content') or a.get('description') or '')[:300]}"
        for a in articles[:15]
    ])
    
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{
            "role": "system",
            "content": f"""You are a geopolitical event detection system.
            From the given news, extract distinct geopolitical events.
            Event types: {', '.join(EVENT_TYPES)}
            
            Return JSON array:
            {{
              "events": [
                {{
                  "title": "Brief event title",
                  "event_type": "one of the types above",
                  "severity": "Low|Medium|High|Critical",
                  "confidence": 0.0-1.0,
                  "countries_involved": ["Country1", "Country2"],
                  "summary": "2-sentence summary"
                }}
              ]
            }}"""
        }, {
            "role": "user",
            "content": content
        }],
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content).get("events", [])
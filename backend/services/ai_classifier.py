from openai import OpenAI
from config import settings
import json

client = OpenAI(api_key=settings.OPENAI_API_KEY)

def summarize_news_batch(articles: list[dict]) -> str:
    headlines = "\n".join([
        f"- {a['title']} ({a.get('source', {}).get('name', 'Unknown')})"
        for a in articles[:30]
    ])
    
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{
            "role": "system",
            "content": """You are a geopolitical intelligence analyst.
            Summarize the key developments from these headlines into 5-8 bullet points.
            Focus on: conflicts, trade disruptions, energy events, sanctions, diplomatic moves.
            Return JSON: {"key_developments": [...], "regions_affected": [...], "severity": "Low|Medium|High|Critical"}"""
        }, {
            "role": "user",
            "content": f"Summarize these geopolitical headlines:\n{headlines}"
        }],
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content)
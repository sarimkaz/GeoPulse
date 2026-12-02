from openai import OpenAI
from config import settings
import json

client = OpenAI(api_key=settings.OPENAI_API_KEY)

def calculate_business_impact(event: dict) -> dict:
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{
            "role": "system",
            "content": """You are a business risk analyst specializing in geopolitical impact.
            Given a geopolitical event, calculate business impact scores and details.
            
            Return JSON:
            {
              "trade_risk": 0-100,
              "energy_risk": 0-100,
              "economic_risk": 0-100,
              "sectors_affected": {
                "Automobile": {"exposure": "Low|Medium|High", "drivers": [...]},
                "Pharma": {"exposure": "...", "drivers": [...]},
                "Technology": {"exposure": "...", "drivers": [...]},
                "Manufacturing": {"exposure": "...", "drivers": [...]},
                "Agriculture": {"exposure": "...", "drivers": [...]},
                "Energy": {"exposure": "...", "drivers": [...]}
              },
              "supply_chain_impact": "description",
              "inflation_pressure": "Low|Medium|High",
              "currency_risk": "description",
              "mitigation_recommendations": ["action1", "action2", "action3"]
            }"""
        }, {
            "role": "user",
            "content": f"""Analyze business impact of this event:
            Type: {event['event_type']}
            Severity: {event['severity']}
            Countries: {event.get('countries_involved', [])}
            Summary: {event['summary']}"""
        }],
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content)
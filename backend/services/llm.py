import json

from openai import OpenAI

from config import settings

_client = OpenAI(api_key=settings.OPENAI_API_KEY)


def chat_json(system: str, user: str, temperature: float = 0.2) -> dict:
    resp = _client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        temperature=temperature,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    )
    return json.loads(resp.choices[0].message.content)


def chat_text(system: str, messages: list[dict], temperature: float = 0.3) -> str:
    resp = _client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        temperature=temperature,
        messages=[{"role": "system", "content": system}, *messages],
    )
    return resp.choices[0].message.content.strip()

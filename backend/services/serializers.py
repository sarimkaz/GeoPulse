from datetime import datetime, timezone


def _aware(dt):
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def time_ago(dt):
    secs = int((datetime.now(timezone.utc) - _aware(dt)).total_seconds())
    if secs < 60:
        return "just now"
    m = secs // 60
    if m < 60:
        return f"{m} minute{'s' if m != 1 else ''} ago"
    h = m // 60
    if h < 24:
        return f"{h} hour{'s' if h != 1 else ''} ago"
    d = h // 24
    return f"{d} day{'s' if d != 1 else ''} ago"


def event_to_dict(e):
    return {
        "id": e.id, "title": e.title, "type": e.type, "severity": e.severity,
        "confidence": e.confidence, "region_code": e.region_code,
        "countries": e.countries or [], "summary": e.summary,
        "signals": e.signals or [], "sources": e.sources or [],
        "time": time_ago(e.created_at), "created_at": _aware(e.created_at).isoformat(),
    }

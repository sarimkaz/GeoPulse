import math
from datetime import datetime, timedelta, timezone

REGIONS = {
    "ME-01": {"name": "Middle East Theater", "lat": 26.0, "lng": 45.0, "radius": 1450000},
    "IP-04": {"name": "Indo-Pacific Theater", "lat": 14.0, "lng": 113.0, "radius": 1700000},
    "EE-02": {"name": "Eastern Europe", "lat": 49.0, "lng": 31.0, "radius": 1200000},
    "AF-07": {"name": "Horn of Africa", "lat": 12.0, "lng": 45.0, "radius": 1000000},
    "AF-03": {"name": "West Africa", "lat": 9.0, "lng": 8.0, "radius": 1000000},
}

LAYER_OF_TYPE = {
    "Military Action": "Conflict",
    "Sanctions": "Sanctions",
    "Trade Restriction": "Trade",
    "Port Closure": "Trade",
    "Energy Disruption": "Energy",
    "Cyber Attack": "Cyber",
}
LAYERS = ["Conflict", "Sanctions", "Trade", "Energy", "Cyber"]
SEV_WEIGHT = {"Critical": 3.0, "High": 2.0, "Medium": 1.0}


def _weight(e, at):
    """Severity x confidence, decayed with a 48h half-life, 7-day window."""
    created = e.created_at if e.created_at.tzinfo else e.created_at.replace(tzinfo=timezone.utc)
    age_h = (at - created).total_seconds() / 3600
    if age_h < 0 or age_h > 168:
        return 0.0
    return SEV_WEIGHT.get(e.severity, 1.0) * (e.confidence / 100) * 0.5 ** (age_h / 48)


def _index(events, at, layers=None, region=None, k=5.0):
    s = 0.0
    for e in events:
        if layers and LAYER_OF_TYPE.get(e.type) not in layers:
            continue
        if region and e.region_code != region:
            continue
        s += _weight(e, at)
    return max(10, round(min(98, 100 * (1 - math.exp(-s / k)))))


def _severity(risk):
    return "Critical" if risk >= 80 else "High" if risk >= 60 else "Moderate"


def risk_map(events):
    now = datetime.now(timezone.utc)
    prev = now - timedelta(hours=24)
    out = {}
    for layer in LAYERS:
        rows = []
        for code, r in REGIONS.items():
            risk = _index(events, now, [layer], code)
            before = _index(events, prev, [layer], code)
            rows.append({
                "name": r["name"], "code": code, "lat": r["lat"], "lng": r["lng"],
                "risk": risk, "delta": f"{risk - before:+.1f}",
                "severity": _severity(risk),
                "radius": int(r["radius"] * (0.75 + risk / 250)),
            })
        out[layer] = sorted(rows, key=lambda x: -x["risk"])
    return out


def risk_scores(events):
    now = datetime.now(timezone.utc)
    prev = now - timedelta(hours=24)
    groups = {
        "trade": ["Trade", "Sanctions"],
        "energy": ["Energy"],
        "economic": None,
    }
    out = {}
    for name, layers in groups.items():
        s_now = _index(events, now, layers, k=10.0)
        s_prev = _index(events, prev, layers, k=10.0)
        out[name] = {"score": s_now, "delta": s_now - s_prev}
    out["overall"] = max(v["score"] for v in out.values())
    return out


def threat_level(overall):
    return "CRITICAL" if overall >= 80 else "HIGH" if overall >= 60 else "ELEVATED" if overall >= 40 else "MODERATE"

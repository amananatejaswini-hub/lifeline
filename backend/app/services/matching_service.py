import math
from typing import Any, Dict, List


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Compute great-circle distance in kilometres between two coordinates."""
    r = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(d_lng / 2) ** 2
    )
    return round(r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 2)


def score_resource_match(resource: Dict[str, Any], needed_qty: float, ref_lat: float, ref_lng: float) -> int:
    """Rank available/limited providers by status, stock fit, and proximity."""
    score = 0
    status = resource.get("status")
    if status == "available":
        score += 50
    elif status == "limited":
        score += 25

    qty = float(resource.get("quantity", 0))
    if qty >= needed_qty:
        score += 30
    elif qty > 0:
        score += 10

    geo = resource.get("geo") or {}
    coords = geo.get("coordinates") or [ref_lng, ref_lat]
    dist = haversine_km(ref_lat, ref_lng, coords[1], coords[0])
    score += max(0, 20 - int(dist * 4))
    return score


def rank_matching_resources(
    resources: List[Dict[str, Any]],
    needed_qty: float,
    ref_lat: float = 17.7245,
    ref_lng: float = 83.3068,
) -> List[Dict[str, Any]]:
    ranked = []
    for item in resources:
        if item.get("status") == "unavailable":
            continue
        geo = item.get("geo") or {}
        coords = geo.get("coordinates") or [ref_lng, ref_lat]
        enriched = dict(item)
        enriched["distance_km"] = haversine_km(ref_lat, ref_lng, coords[1], coords[0])
        enriched["match_score"] = score_resource_match(item, needed_qty, ref_lat, ref_lng)
        ranked.append(enriched)
    ranked.sort(key=lambda x: x["match_score"], reverse=True)
    return ranked

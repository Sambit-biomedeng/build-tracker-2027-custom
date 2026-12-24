#!/usr/bin/env python3
"""Build the 2027 astro data used by the tracker.

Requires: pip install pyswisseph, and Swiss Ephemeris files (sepl_18.se1,
semo_18.se1, seas_18.se1) in the directory passed via EPHE_PATH.

All calculations: geocentric, tropical zodiac, Swiss Ephemeris.
Reference timezone for displayed dates/times: Asia/Kolkata (IST, UTC+5:30).
"""
from __future__ import annotations

import argparse
import json
import math
import os
from datetime import date, datetime, timedelta, timezone

import swisseph as swe

TZ_OFFSET_H = 5.5  # IST
TZ_NAME = "Asia/Kolkata"
TZ_LABEL = "IST"

SIGNS = [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
]
SIGN_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"]
ELEMENTS = ["Fire", "Earth", "Air", "Water"] * 3

BODIES = [
    ("su", "Sun", swe.SUN, "☉"),
    ("mo", "Moon", swe.MOON, "☽"),
    ("me", "Mercury", swe.MERCURY, "☿"),
    ("ve", "Venus", swe.VENUS, "♀"),
    ("ma", "Mars", swe.MARS, "♂"),
    ("ju", "Jupiter", swe.JUPITER, "♃"),
    ("sa", "Saturn", swe.SATURN, "♄"),
    ("ur", "Uranus", swe.URANUS, "♅"),
    ("ne", "Neptune", swe.NEPTUNE, "♆"),
    ("pl", "Pluto", swe.PLUTO, "♇"),
]
BODY_BY_KEY = {b[0]: b for b in BODIES}
RETRO_BODIES = [b for b in BODIES if b[0] not in ("su", "mo")]

FLAGS = swe.FLG_SWIEPH | swe.FLG_SPEED


def jd_from_local(y: int, m: int, d: int, hour: float = 0.0) -> float:
    """Julian day for a local IST date/time."""
    return swe.julday(y, m, d, hour - TZ_OFFSET_H)


def jd_from_date(d: date, hour: float = 0.0) -> float:
    return jd_from_local(d.year, d.month, d.day, hour)


def local_from_jd(jd: float) -> datetime:
    """UTC JD -> naive datetime in IST, rounded to the nearest minute."""
    y, m, d, h = swe.revjul(jd + TZ_OFFSET_H / 24.0)
    base = datetime(y, m, d)
    minutes = int(round(h * 60))
    return base + timedelta(minutes=minutes)


def date_key(dt: datetime) -> str:
    return dt.strftime("%Y-%m-%d")


def time_key(dt: datetime) -> str:
    return dt.strftime("%H:%M")


def deg_in_sign(lon: float) -> float:
    return lon % 30.0


def dms(deg: float) -> str:
    deg = deg % 30.0
    d = int(deg)
    m = int(round((deg - d) * 60))
    if m == 60:
        d, m = d + 1, 0
    return f"{d}°{m:02d}′"


def norm360(x: float) -> float:
    return x % 360.0


def angle_diff(a: float, b: float) -> float:
    """Signed smallest difference a-b in (-180, 180]."""
    return (a - b + 180.0) % 360.0 - 180.0


def body_lon(jd: float, planet: int):
    vals, _ = swe.calc_ut(jd, planet, FLAGS)
    return vals[0] % 360.0, vals[3]  # longitude, speed


def body_pos(jd: float, planet: int):
    lon, speed = body_lon(jd, planet)
    sign = int(lon // 30)
    return {
        "lon": lon,
        "speed": speed,
        "retro": speed < 0,
        "sign": sign,
        "signName": SIGNS[sign],
        "deg": lon % 30.0,
        "degLabel": dms(lon % 30.0),
    }


def bisect(fn, lo: float, hi: float, iters: int = 48) -> float:
    """Find root of scalar fn on [lo, hi] with opposite signs."""
    flo = fn(lo)
    for _ in range(iters):
        mid = (lo + hi) / 2
        fmid = fn(mid)
        if (flo <= 0 <= fmid) or (flo >= 0 >= fmid):
            hi = mid
        else:
            lo, flo = mid, fmid
    return (lo + hi) / 2


def scan(fn, start: date, end: date, step_hours: float = 6.0):
    """Yield consecutive (jd0, jd1, v0, v1) samples for scalar fn."""
    jd = jd_from_date(start)
    end_jd = jd_from_date(end)
    prev = fn(jd)
    while jd < end_jd:
        nxt_jd = min(jd + step_hours / 24.0, end_jd)
        cur = fn(nxt_jd)
        yield jd, nxt_jd, prev, cur
        jd, prev = nxt_jd, cur


# ---------------------------------------------------------------------------
# Stations + retrograde windows
# ---------------------------------------------------------------------------

def find_stations(planet: int, start: date, end: date, step_hours: float = 6.0):
    events = []
    for jd0, jd1, v0, v1 in scan(lambda j: body_lon(j, planet)[1], start, end, step_hours):
        if (v0 < 0) != (v1 < 0):
            jd = bisect(lambda j: body_lon(j, planet)[1], jd0, jd1)
            pos = body_pos(jd, planet)
            dt = local_from_jd(jd)
            events.append({
                "jd": jd,
                "type": "retro" if v0 > 0 else "direct",  # direct -> retro == station retrograde
                "dt": dt,
                "date": date_key(dt),
                "time": time_key(dt),
                **pos,
            })
    # de-duplicate
    dedup = []
    for e in events:
        if not dedup or abs(e["jd"] - dedup[-1]["jd"]) > 0.5:
            dedup.append(e)
    return dedup


def find_ingresses(planet: int, start: date, end: date, step_hours: float = 6.0):
    events = []
    for jd0, jd1, v0, v1 in scan(lambda j: body_lon(j, planet)[0], start, end, step_hours):
        s0, s1 = int(v0 // 30), int(v1 // 30)
        if s0 == s1:
            continue
        # Find crossing of the 30-degree boundary between s0 and s1.
        # Works for direct (s1 = s0+1) and retrograde (s1 = s0-1), incl. wrap.
        if (s1 - s0) % 12 == 1:
            boundary = (s0 + 1) * 30.0
            f = lambda j: angle_diff(body_lon(j, planet)[0], boundary)
        else:
            boundary = s0 * 30.0
            f = lambda j: angle_diff(body_lon(j, planet)[0], boundary)
        # Ensure sign change across interval for the chosen boundary.
        if not (f(jd0) * f(jd1) <= 0):
            # Slow body wrapping around 360: fall back to longitude progress.
            f = lambda j: angle_diff(body_lon(j, planet)[0], v1)
        jd = bisect(f, jd0, jd1)
        # Nudge a few seconds past the exact cusp so the reported sign is the
        # destination sign rather than the old sign at 29°59′59.99″.
        pos = body_pos(jd + 0.0005, planet)
        pos["sign"] = s1
        pos["signName"] = SIGNS[s1]
        dt = local_from_jd(jd)
        events.append({
            "jd": jd,
            "dt": dt,
            "date": date_key(dt),
            "time": time_key(dt),
            **pos,
        })
    dedup = []
    for e in events:
        if not dedup or abs(e["jd"] - dedup[-1]["jd"]) > 0.25:
            dedup.append(e)
    return dedup


def build_retrogrades(year: int):
    windows = []
    stations_in_year = []
    for key, name, planet, glyph in RETRO_BODIES:
        # Wide scan so windows that begin before / end after the year are captured.
        start = date(year - 2, 1, 1)
        end = date(year + 2, 1, 1)
        stations = find_stations(planet, start, end, step_hours=12.0 if key in ("ur", "ne", "pl") else 6.0)
        for s in stations:
            if s["date"].startswith(str(year)):
                stations_in_year.append((key, s))
        i = 0
        while i < len(stations):
            if stations[i]["type"] == "retro" and i + 1 < len(stations) and stations[i + 1]["type"] == "direct":
                a, b = stations[i], stations[i + 1]
                if a["date"] <= f"{year}-12-31" and b["date"] >= f"{year}-01-01":
                    windows.append({
                        "planet": key,
                        "name": name,
                        "glyph": glyph,
                        "start": a["date"],
                        "startTime": a["time"],
                        "end": b["date"],
                        "endTime": b["time"],
                        "startSign": a["sign"],
                        "startSignName": a["signName"],
                        "startDeg": round(a["deg"], 2),
                        "startDegLabel": a["degLabel"],
                        "endSign": b["sign"],
                        "endSignName": b["signName"],
                        "endDeg": round(b["deg"], 2),
                        "endDegLabel": b["degLabel"],
                        "rxStart": a["dt"].isoformat(),
                        "rxEnd": b["dt"].isoformat(),
                        "days": (b["dt"].date() - a["dt"].date()).days,
                        "fromPrevYear": a["date"] < f"{year}-01-01",
                        "toNextYear": b["date"] > f"{year}-12-31",
                        "jdStart": a["jd"],
                        "jdEnd": b["jd"],
                    })
                i += 2
            else:
                i += 1

    # Add sign changes inside each window (e.g. Mercury may change signs while retrograde)
    # and the wider "shadow" zone for the fast personal planets (Mercury, Mars).
    for w in windows:
        key = w["planet"]
        planet = BODY_BY_KEY[key][2]
        ings = find_ingresses(planet, datetime.fromisoformat(w["rxStart"]).date(), datetime.fromisoformat(w["rxEnd"]).date(), 6.0)
        w["ingresses"] = [
            {
                "date": e["date"], "time": e["time"], "sign": e["sign"],
                "signName": e["signName"], "deg": 29.99, "degLabel": "29°59′", "retro": True,
            }
            for e in ings if w["rxStart"] < e["dt"].isoformat() < w["rxEnd"]
        ]
        if key in ("me", "ma"):
            # The shadow zone is the arc between the direct-station degree and the
            # retrograde-station degree. Pre-shadow starts when the planet first crosses
            # the direct-station degree; post-shadow ends when it finally re-crosses the
            # retrograde-station degree after turning direct.
            start_lon = w["startSign"] * 30.0 + w["startDeg"]   # retrograde station degree
            end_lon = w["endSign"] * 30.0 + w["endDeg"]         # direct station degree
            dt_s = datetime.fromisoformat(w["rxStart"])
            dt_e = datetime.fromisoformat(w["rxEnd"])
            jd_s = swe.julday(dt_s.year, dt_s.month, dt_s.day, dt_s.hour + dt_s.minute / 60 - TZ_OFFSET_H)
            jd_e = swe.julday(dt_e.year, dt_e.month, dt_e.day, dt_e.hour + dt_e.minute / 60 - TZ_OFFSET_H)

            def find_direct_crossing(target_lon: float, a: float, b: float):
                def f(j):
                    return angle_diff(body_lon(j, planet)[0], target_lon)
                for jd0, jd1, v0, v1 in scan(f, local_from_jd(a).date(), local_from_jd(b).date(), 6.0):
                    if v0 * v1 <= 0:
                        root = bisect(f, jd0, jd1)
                        if abs(angle_diff(body_lon(root, planet)[0], target_lon)) < 0.5 and body_lon(root, planet)[1] > 0:
                            return root
                return None

            pre = find_direct_crossing(end_lon, jd_s - 150.0, jd_s)
            post = find_direct_crossing(start_lon, jd_e, jd_e + 150.0)
            if pre is not None and post is not None:
                a, b = local_from_jd(pre), local_from_jd(post)
                w["shadowStart"] = a.isoformat(timespec="minutes")
                w["shadowEnd"] = b.isoformat(timespec="minutes")
                w["shadowStartDate"] = date_key(a)
                w["shadowEndDate"] = date_key(b)
                w["shadowStartTime"] = time_key(a)
                w["shadowEndTime"] = time_key(b)
                w["shadowDays"] = (b.date() - a.date()).days
    windows.sort(key=lambda w: w["jdStart"])
    stations_in_year.sort(key=lambda x: x[1]["jd"])
    return windows, stations_in_year


def build_ingresses(year: int):
    out = []
    for key, name, planet, glyph in BODIES:
        if key == "mo":
            continue  # too frequent for the event list; Moon sign is in the daily data
        step = 3.0 if key in ("su", "me", "ve", "ma") else 12.0
        start = date(year - 1, 12, 1)
        end = date(year + 1, 2, 1)
        for e in find_ingresses(planet, start, end, step_hours=step):
            if not e["date"].startswith(str(year)):
                continue
            out.append({
                "type": "ingress",
                "planet": key,
                "name": name,
                "glyph": glyph,
                "date": e["date"],
                "time": e["time"],
                "sign": e["sign"],
                "signName": e["signName"],
                "deg": 29.99 if e["retro"] else 0.0,
                "degLabel": "29°59′" if e["retro"] else "0°00′",
                "retro": e["retro"],
                "label": f"{name} {'re-enters' if e['retro'] else 'enters'} {e['signName']}",
            })
    out.sort(key=lambda e: (e["date"], e["time"]))
    return out


# ---------------------------------------------------------------------------
# Lunar data
# ---------------------------------------------------------------------------

def elongation(jd: float) -> float:
    sun, _ = body_lon(jd, swe.SUN)
    moon, _ = body_lon(jd, swe.MOON)
    return norm360(moon - sun)


def phase_name(phase: float) -> str:
    deg = phase * 360.0
    if deg < 7.5 or deg >= 352.5:
        return "New Moon"
    if deg < 82.5:
        return "Waxing Crescent"
    if deg < 97.5:
        return "First Quarter"
    if deg < 172.5:
        return "Waxing Gibbous"
    if deg < 187.5:
        return "Full Moon"
    if deg < 262.5:
        return "Waning Gibbous"
    if deg < 277.5:
        return "Last Quarter"
    return "Waning Crescent"


def build_lunations(year: int):
    out = []
    # Start a little before the year so we catch early January events.
    start = date(year - 1, 12, 1)
    end = date(year + 1, 2, 1)
    targets = [(0.0, "new"), (180.0, "full")]
    for target, kind in targets:
        def f(j):
            e = elongation(j)
            # signed distance from target; target 0 uses wrap-around
            return angle_diff(e, target)
        for jd0, jd1, v0, v1 in scan(f, start, end, 6.0):
            # Ignore artifacts near the wrap for new moon (difference jumps from ~180 to -180 at full moon),
            # and near full moon (jumps at new moon).
            if v0 * v1 <= 0:
                jd = bisect(f, jd0, jd1)
                dt = local_from_jd(jd)
                moon = body_pos(jd, swe.MOON)
                sun = body_pos(jd, swe.SUN)
                if (kind == "new" and abs(angle_diff(elongation(jd), 0.0)) > 1.0) or (
                    kind == "full" and abs(angle_diff(elongation(jd), 180.0)) > 1.0
                ):
                    continue
                body = sun if kind == "new" else moon
                out.append({
                    "jd": jd,
                    "type": kind,
                    "label": f"{phase_name(0.0 if kind == 'new' else 0.5)} in {body['signName']}",
                    "date": date_key(dt),
                    "time": time_key(dt),
                    "sign": body["sign"],
                    "signName": body["signName"],
                    "deg": round(body["deg"], 2),
                    "degLabel": body["degLabel"],
                })
    out.sort(key=lambda x: x["jd"])
    dedup = []
    for e in out:
        if not dedup or not (dedup[-1]["type"] == e["type"] and abs(dedup[-1]["jd"] - e["jd"]) < 2):
            dedup.append(e)
    for e in dedup:
        del e["jd"]
    return [e for e in dedup if e["date"].startswith(str(year))]


def find_moon_ingresses(start_jd: float, end_jd: float):
    """Return list of (jd, from_sign, to_sign) Moon sign ingresses."""
    res = []
    jd = start_jd
    prev_sign = int(body_lon(jd, swe.MOON)[0] // 30)
    step = 2.0 / 24.0  # 2 hours
    while jd < end_jd:
        nxt = min(jd + step, end_jd)
        s1 = int(body_lon(nxt, swe.MOON)[0] // 30)
        if s1 != prev_sign:
            boundary = ((prev_sign + 1) % 12) * 30.0
            # distance travelled forward past boundary
            def f(j):
                return ((body_lon(j, swe.MOON)[0] - boundary + 180.0) % 360.0) - 180.0
            root = bisect(f, jd, nxt)
            res.append((root, prev_sign, s1))
            prev_sign = s1
        jd = nxt
    return res


ASPECTS = [(0, 0.0), (60, 0.0), (90, 0.0), (120, 0.0), (180, 0.0)]
ASPECT_PLANETS = [swe.SUN, swe.MERCURY, swe.VENUS, swe.MARS, swe.JUPITER, swe.SATURN]


def last_aspect_before(jd_ingress: float, max_lookback_days: float = 3.0):
    """Find the last exact classical major aspect between Moon and Sun..Saturn
    before the Moon ingress at jd_ingress. Returns JD or None."""
    def last_offset(jd):
        moon, _ = body_lon(jd, swe.MOON)
        best = None
        for p in ASPECT_PLANETS:
            plon, _ = body_lon(jd, p)
            for asp, _ in ASPECTS:
                # signed error relative to exact aspect
                best = min(best, abs(angle_diff(moon - plon, asp))) if best is not None else abs(angle_diff(moon - plon, asp))
        return best

    step = 20.0 / 1440.0  # 20 minutes
    jd = jd_ingress
    prev = jd - step
    found = None
    while jd > jd_ingress - max_lookback_days:
        # detect a crossing for each aspect/planet inside [prev, jd]
        hits = []
        for p in ASPECT_PLANETS:
            for asp, _ in ASPECTS:
                def f(j):
                    moon, _ = body_lon(j, swe.MOON)
                    plon, _ = body_lon(j, p)
                    return angle_diff(moon - plon, asp)
                f0, f1 = f(prev), f(jd)
                if f0 == 0 or f0 * f1 < 0:
                    try:
                        root = bisect(f, prev, jd)
                    except Exception:
                        continue
                    # Verify it isn't a wrap artifact: angular error must be small at root.
                    if abs(f(root)) < 0.5:
                        hits.append(root)
        if hits:
            found = max(hits)
            break
        jd, prev = prev, prev - step
    return found


def build_voids(year: int):
    start = jd_from_local(year - 1, 12, 1, 0.0)
    end = jd_from_local(year + 1, 1, 15, 0.0)
    ingresses = find_moon_ingresses(start, end)
    voids = []
    prev_root = None
    for root, s0, s1 in ingresses:
        # The void for a sign runs from the last classical aspect inside that sign
        # (or from the ingress itself if there is no aspect) until the next ingress.
        last = last_aspect_before(root)
        if prev_root is None:
            prev_root = root
            continue
        start_jd = prev_root if last is None else max(last, prev_root)
        a, b = local_from_jd(start_jd), local_from_jd(root)
        prev_root = root
        # Keep voids that overlap the requested year (plus the Dec before for context).
        if b.strftime("%Y-%m-%d") < f"{year}-01-01" or a.strftime("%Y-%m-%d") > f"{year}-12-31":
            continue
        # skip very short voids (< 5 minutes) as noise
        if (b - a).total_seconds() < 300:
            continue
        voids.append({
            "start": a.isoformat(timespec="minutes"),
            "end": b.isoformat(timespec="minutes"),
            "startDate": date_key(a),
            "startTime": time_key(a),
            "endDate": date_key(b),
            "endTime": time_key(b),
            "sign": s0,
            "signName": SIGNS[s0],
            "nextSign": s1,
            "nextSignName": SIGNS[s1],
        })
    voids.sort(key=lambda v: v["start"])
    return voids


# ---------------------------------------------------------------------------
# Eclipses
# ---------------------------------------------------------------------------

def build_eclipses(year: int):
    out = []
    solar_types = [
        (getattr(swe, "ECL_TOTAL", None), "Total Solar Eclipse"),
        (getattr(swe, "ECL_ANNULAR", None), "Annular Solar Eclipse"),
        (getattr(swe, "ECL_PARTIAL", None), "Partial Solar Eclipse"),
        (getattr(swe, "ECL_ANNULAR_TOTAL", None), "Hybrid Solar Eclipse"),
    ]
    lunar_types = [
        (getattr(swe, "ECL_TOTAL", None), "Total Lunar Eclipse"),
        (getattr(swe, "ECL_PARTIAL", None), "Partial Lunar Eclipse"),
        (getattr(swe, "ECL_PENUMBRAL", None), "Penumbral Lunar Eclipse"),
    ]
    jd = jd_from_local(year - 1, 12, 1, 0.0)
    limit = jd_from_local(year + 1, 1, 15, 0.0)
    while jd < limit:
        # Solar
        ret, t = swe.sol_eclipse_when_glob(jd, FLAGS, 0)
        if ret != -1 and t[0] < limit:
            kind = "Solar Eclipse"
            for flag, label in solar_types:
                if flag is not None and ret & flag:
                    kind = label
                    break
            dt = local_from_jd(t[0])
            if dt.year == year:
                sun = body_pos(t[0], swe.SUN)
                out.append({
                    "type": "solar",
                    "kind": kind,
                    "date": date_key(dt),
                    "time": time_key(dt),
                    "sign": sun["sign"],
                    "signName": sun["signName"],
                    "deg": round(sun["deg"], 2),
                    "degLabel": sun["degLabel"],
                    "glyph": "☉",
                })
        # Lunar
        ret, t = swe.lun_eclipse_when(jd, FLAGS, 0)
        if ret != -1 and t[0] < limit:
            kind = "Lunar Eclipse"
            for flag, label in lunar_types:
                if flag is not None and ret & flag:
                    kind = label
                    break
            dt = local_from_jd(t[0])
            if dt.year == year:
                moon = body_pos(t[0], swe.MOON)
                out.append({
                    "type": "lunar",
                    "kind": kind,
                    "date": date_key(dt),
                    "time": time_key(dt),
                    "sign": moon["sign"],
                    "signName": moon["signName"],
                    "deg": round(moon["deg"], 2),
                    "degLabel": moon["degLabel"],
                    "glyph": "☽",
                })
        jd = t[0] + 10.0
    # If the first search found an eclipse before the year, keep moving until we're inside/after.
    seen = set()
    unique = []
    for e in sorted(out, key=lambda e: (e["date"], e["time"])):
        k = (e["date"], e["kind"])
        if k not in seen:
            seen.add(k)
            unique.append(e)
    return unique


# ---------------------------------------------------------------------------
# Daily records
# ---------------------------------------------------------------------------

def build_daily(year: int):
    # Dec 1 of previous year -> Jan 15 of next year, so "today" works on both edges.
    start = date(year - 1, 12, 1)
    end = date(year + 1, 1, 15)
    days = []
    cur = start
    fields = ["su", "mo", "me", "ve", "ma", "ju", "sa", "ur", "ne", "pl"]
    while cur <= end:
        jd = jd_from_date(cur, 12.0)
        rec = {"date": cur.isoformat(), "p": {}}
        for key in fields:
            planet = BODY_BY_KEY[key][2]
            lon, speed = body_lon(jd, planet)
            rec["p"][key] = [int(lon // 30), round(lon % 30.0, 2), 1 if speed < 0 else 0]
        elong = elongation(jd)
        phase = elong / 360.0
        rec["phase"] = round(phase, 4)
        rec["phaseName"] = phase_name(phase)
        rec["illum"] = round((1 - math.cos(math.radians(elong))) / 2, 3)
        days.append(rec)
        cur += timedelta(days=1)
    return {"start": start.isoformat(), "end": end.isoformat(), "days": days}


def build_monthly(year: int):
    out = []
    for m in range(1, 13):
        jd = jd_from_local(year, m, 15, 12.0)
        snap = {}
        for key, name, planet, glyph in BODIES:
            pos = body_pos(jd, planet)
            snap[key] = {
                "sign": pos["sign"], "signName": pos["signName"],
                "deg": round(pos["deg"], 2), "degLabel": pos["degLabel"],
                "retro": pos["retro"],
            }
        out.append({"month": m, "key": f"{year}-{m:02d}", "snapshot": snap})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ephe", default=os.environ.get("EPHE_PATH", "./ephe"))
    ap.add_argument("--out", default="astro-data.js")
    ap.add_argument("--year", type=int, default=2027)
    args = ap.parse_args()

    swe.set_ephe_path(args.ephe)
    year = args.year

    retrogrades, stations_all = build_retrogrades(year)
    stations = []
    for key, s in sorted(stations_all, key=lambda x: x[1]["jd"]):
        if not s["date"].startswith(str(year)):
            continue
        stations.append({
            "type": "station",
            "planet": key,
            "name": BODY_BY_KEY[key][1],
            "glyph": BODY_BY_KEY[key][3],
            "date": s["date"],
            "time": s["time"],
            "station": s["type"],  # 'retro' = station retrograde, 'direct' = station direct
            "sign": s["sign"],
            "signName": s["signName"],
            "deg": round(s["deg"], 2),
            "degLabel": s["degLabel"],
            "label": f"{BODY_BY_KEY[key][1]} stations {'retrograde' if s['type'] == 'retro' else 'direct'} in {s['signName']}",
        })

    ingresses = build_ingresses(year)
    lunations = build_lunations(year)
    voids = build_voids(year)
    eclipses = build_eclipses(year)
    daily = build_daily(year)
    monthly = build_monthly(year)
    data = {
        "meta": {
            "year": year,
            "zodiac": "Tropical, geocentric",
            "ephemeris": f"Swiss Ephemeris {swe.version}",
            "timezone": TZ_NAME,
            "timezoneLabel": TZ_LABEL,
            "utcOffset": "+05:30",
            "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "signs": [{"name": n, "glyph": g, "element": e} for n, g, e in zip(SIGNS, SIGN_GLYPHS, ELEMENTS)],
            "bodies": [{"key": k, "name": n, "glyph": g} for k, n, _, g in BODIES],
            "notes": [
                "All dates and times are for IST (Asia/Kolkata, UTC+05:30). In another timezone a station or ingress can land on the neighbouring calendar day.",
                "Retrograde windows run from the exact retrograde station (start) to the exact direct station (end).",
                "Moon phases in the daily calendar are calculated at 12:00 IST; exact New/Full Moon times are listed separately.",
                "Void-of-course Moon uses the classical definition: the Moon's last exact major aspect (conjunction, sextile, square, trine, opposition) to Sun through Saturn before it changes sign. Some astrologers also include the outer planets.",
                "Astrology is a reflective planning tool here, not a scientifically established predictor. Use it to build buffers and rhythms; keep decisions grounded in evidence, contracts, medical advice and your own judgement.",
            ],
        },
        "retrogrades": retrogrades,
        "stations": stations,
        "ingresses": ingresses,
        "lunations": lunations,
        "eclipses": eclipses,
        "voids": voids,
        "daily": daily,
        "monthly": monthly,
    }

    with open(args.out, "w", encoding="utf-8") as f:
        f.write("// Generated by scripts/build_astro_data.py — do not edit by hand.\n")
        f.write("window.ASTRO = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    # Summary for humans
    print(f"Wrote {args.out}")
    print("Retrograde windows overlapping the year:")
    for w in retrogrades:
        print(f"  {w['name']:<8} {w['start']} {w['startTime']} -> {w['end']} {w['endTime']}  "
              f"({w['startSignName']} {w['startDegLabel']} -> {w['endSignName']} {w['endDegLabel']}), {w['days']} days"
              + (" [from prev year]" if w["fromPrevYear"] else "") + (" [into next year]" if w["toNextYear"] else ""))
        for ing in w["ingresses"]:
            print(f"      re-enters/enters {ing['signName']} {ing['date']} {ing['time']}")
    print("Stations in year:")
    for s in stations:
        print(f"  {s['date']} {s['time']} {s['label']} {s['degLabel']}")
    print("Eclipses:")
    for e in eclipses:
        print(f"  {e['date']} {e['time']} {e['kind']} in {e['signName']} {e['degLabel']}")
    print(f"Voids: {len(voids)}; lunations: {len(lunations)}; ingresses: {len(ingresses)}; days: {len(daily['days'])}")


if __name__ == "__main__":
    main()

"""국토교통부 아파트 매매 실거래가 상세 자료를 받아 data/deals.json을 고친다.

인증키(MOLIT_KEY)와 대상 단지(TARGET)는 GitHub Secrets에서만 읽는다.
실패하면 0이 아닌 값으로 끝나고 기존 파일은 건드리지 않는다.
"""
import datetime as dt
import json
import os
import pathlib
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from statistics import mean

URL = "https://apis.data.go.kr/1613000/RTMSDataSvcAptTradeDev/getRTMSDataSvcAptTradeDev"
FILE = pathlib.Path(__file__).resolve().parent.parent / "data" / "deals.json"
KST = dt.timezone(dt.timedelta(hours=9))
MONTHS, ROWS = 4, 1000


def norm(s):
    return "".join((s or "").split()).lower()


def kind(d):
    """내 면적이면 0, 다른 면적이면 그 면적(㎡, 정수)."""
    return d[5] if len(d) > 5 else 0


def month_time(d):
    return d[0] * 12 + d[1] - 1 + d[2] / 31


def base_price(deals, today):
    """내 면적 6층 이상의 최근 거래 평균(만원). 앱의 highOf()와 같은 식이다."""
    t = month_time((today.year, today.month, today.day))
    for w in (3, 6, 9, 12):
        a = [d[4] for d in deals if not kind(d) and d[3] > 5 and t - w < month_time(d) <= t]
        if len(a) >= 3 or (w == 12 and a):
            return round(mean(a), 1)
    return None


def low_ratio(deals, today):
    """최근 1년 5층 이하가 같은 면적, 앞뒤 3개월의 6층 이상 평균 대비 얼마에 팔렸는지. 앱의 lowOf()와 같은 식이다."""
    t, rows = month_time((today.year, today.month, today.day)), []
    for x in deals:
        if x[3] <= 5:
            h = [y[4] for y in deals if kind(y) == kind(x) and y[3] > 5 and abs(month_time(y) - month_time(x)) <= 3]
            if len(h) >= 3:
                rows.append((month_time(x), x[4] / mean(h)))
    for w in (12, 24, 36):
        a = [r for m, r in rows if t - w < m <= t]
        if len(a) >= 3:
            return round(mean(a), 4)
    return round(mean(r for _, r in rows), 4) if rows else None


def parse(xml, target):
    """(전체 건수, 쓸 거래 목록). 해제 거래와 직거래는 뺀다."""
    root = ET.fromstring(xml)
    code = root.findtext(".//resultCode")
    if code is None or code.strip("0"):
        reason = root.findtext(".//returnReasonCode") or code or "?"
        raise RuntimeError(f"API 오류 코드 {reason}")
    out = []
    for it in root.iter("item"):
        g = lambda k: (it.findtext(k) or "").strip()
        if norm(g("aptNm")) != norm(target["apt"]):
            continue
        if g("cdealType") or g("cdealDay") or g("dealingGbn") == "직거래":
            continue
        area = float(g("excluUseAr"))
        own = any(abs(area - a) < 0.001 for a in target["areas"])
        out.append([int(g("dealYear")), int(g("dealMonth")), int(g("dealDay")), int(g("floor")), int(g("dealAmount").replace(",", ""))] + ([] if own else [int(area)]))
    return int(root.findtext(".//totalCount") or 0), out


def get(params):
    last = None
    for i in range(3):
        try:
            with urllib.request.urlopen(URL + "?" + urllib.parse.urlencode(params), timeout=40) as r:
                return r.read()
        except (urllib.error.URLError, TimeoutError) as e:
            last = f"HTTP {e.code}" if isinstance(e, urllib.error.HTTPError) else type(e).__name__
            time.sleep(5 * (i + 1))
    raise RuntimeError(f"접속 실패: {last}")  # 주소에는 인증키가 있으므로 찍지 않는다


def fetch(ym, key, target):
    page, seen, out = 1, 0, []
    while True:
        total, got = parse(get({"serviceKey": key, "LAWD_CD": target["lawd"], "DEAL_YMD": f"{ym[0]}{ym[1]:02d}", "pageNo": page, "numOfRows": ROWS}), target)
        out += got
        seen += ROWS
        if seen >= total:
            return out
        page += 1


def merge(data, months, fresh, today):
    old = [d for d in data["deals"] if (d[0], d[1]) in months]
    if old and not fresh:
        raise RuntimeError("최근 거래가 한 건도 없어 기존 자료를 유지합니다")
    deals = sorted([d for d in data["deals"] if (d[0], d[1]) not in months] + fresh)
    day = today.isoformat()
    hist = [h for h in data.get("history", []) if h["asOf"] != day]
    base, low = base_price(deals, today), low_ratio(deals, today)
    if base is not None:
        hist.append({"asOf": day, "base": base, "low": low})
    return {"asOf": day, "deals": deals, "history": hist[-60:]}


def recent_months(today):
    m = today.year * 12 + today.month - 1
    return [((m - i) // 12, (m - i) % 12 + 1) for i in range(MONTHS)]


def main():
    key, raw = os.environ.get("MOLIT_KEY", "").strip(), os.environ.get("TARGET", "").strip()
    if not key or not raw:
        raise RuntimeError("MOLIT_KEY 또는 TARGET이 GitHub Secrets에 없습니다")
    key, target = urllib.parse.unquote(key), json.loads(raw)
    today = dt.datetime.now(KST).date()
    months = recent_months(today)
    fresh = [d for ym in months for d in fetch(ym, key, target)]
    data = merge(json.loads(FILE.read_text(encoding="utf-8")), months, fresh, today)
    tmp = FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")
    tmp.replace(FILE)
    print(f"갱신 성공: 최근 {MONTHS}개월 {len(fresh)}건, 전체 {len(data['deals'])}건")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # 기존 자료는 그대로 두고 실패로 끝낸다
        print(f"갱신 실패: {e if isinstance(e, RuntimeError) else type(e).__name__}", file=sys.stderr)
        sys.exit(1)

"""Polite, cached, serial client for the Wikimedia action APIs (stdlib only)."""
import gzip
import hashlib
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request

UA = "motoryx-data-builder/1.0"
CACHE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".cache")
EN = "https://en.wikipedia.org/w/api.php"
WD = "https://www.wikidata.org/w/api.php"
COMMONS = "https://commons.wikimedia.org/w/api.php"

_interval = 2.5
_last = 0.0
_ok = 0
stats = {"net": 0, "cache": 0, "throttled": 0}


def log(*a):
    print(time.strftime("%H:%M:%S"), *a, flush=True)


def call(endpoint, params):
    """One API request (POST body, so long title lists are fine). Cached on disk."""
    params = dict(params, format="json", formatversion="2")
    key = hashlib.sha1((endpoint + json.dumps(params, sort_keys=True)).encode()).hexdigest()
    path = os.path.join(CACHE, key[:2], key + ".json.gz")
    if os.path.exists(path):
        stats["cache"] += 1
        with gzip.open(path, "rt", encoding="utf-8") as f:
            return json.load(f)

    global _interval, _last, _ok
    # Wikidata counts query-service lag into maxlag, which stalls plain reads for long stretches
    body = urllib.parse.urlencode(dict(params, maxlag="12" if endpoint == WD else "5")).encode()
    attempt = lagged = 0
    while attempt < 20:
        wait = _last + _interval - time.time()
        if wait > 0:
            time.sleep(wait)
        _last = time.time()
        retry = None
        try:
            req = urllib.request.Request(
                endpoint, data=body,
                headers={"User-Agent": UA, "Accept-Encoding": "gzip"})
            with urllib.request.urlopen(req, timeout=120) as r:
                raw = r.read()
                if r.headers.get("Content-Encoding") == "gzip":
                    raw = gzip.decompress(raw)
                retry = r.headers.get("Retry-After")
            data = json.loads(raw)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504):
                raise
            retry = e.headers.get("Retry-After")
            data = {"error": {"code": str(e.code)}}
        except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as e:
            data = {"error": {"code": "network " + str(e)}}

        err = data.get("error")
        if err:
            code = err.get("code", "")
            if code == "maxlag" and lagged < 120:  # servers are behind: wait it out, up to ~1 hour
                lagged += 1
                stats["throttled"] += 1
                if lagged % 10 == 1:
                    log(f"  maxlag: waiting ({err.get('info', '')})")
                time.sleep(30)
                continue
            attempt += 1
            if code in ("429", "maxlag", "ratelimited") or code.startswith(("5", "network", "internal_api")) or "busy" in code or "readonly" in code:
                stats["throttled"] += 1
                _ok = 0
                if code in ("429", "ratelimited"):
                    _interval = min(_interval * 1.4, 8.0)
                pause = int(retry) if retry and retry.isdigit() else min(10 * (attempt + 1), 120)
                log(f"  {code}: sleeping {pause}s (interval now {_interval:.1f}s)")
                time.sleep(pause + 1)
                continue
            raise RuntimeError(f"API error {err}")

        stats["net"] += 1
        _ok += 1
        if _ok >= 25:
            _interval = max(_interval * 0.9, 2.0)
            _ok = 0
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with gzip.open(path + ".tmp", "wt", encoding="utf-8") as f:
            json.dump(data, f)
        os.replace(path + ".tmp", path)
        return data
    raise RuntimeError("API kept failing; rerun later (cache makes it resumable)")


def query_all(endpoint, params):
    """Yield every response of a continued query."""
    cont = {}
    while True:
        data = call(endpoint, dict(params, action="query", **cont))
        yield data
        if "continue" not in data:
            return
        cont = data["continue"]


def chunks(seq, n):
    for i in range(0, len(seq), n):
        yield seq[i:i + n]

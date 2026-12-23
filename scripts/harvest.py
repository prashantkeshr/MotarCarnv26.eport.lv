"""MOTORX data harvester. Usage: python scripts/harvest.py [--sample N] [--out DIR]

Sources: English Wikipedia, Wikidata, Wikimedia Commons (public APIs). Output follows src/catalog/types.ts.
Raw responses are cached in scripts/.cache/, so reruns are cheap and resumable (delete it to refresh).
"""
import argparse
import datetime
import html
import json
import os
import re
import shutil
import sys
import unicodedata
import urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, "harvest"))

from api import COMMONS, EN, WD, call, chunks, log, query_all, stats  # noqa: E402
from discover import discover, discover_missiles, discover_new  # noqa: E402
import regions  # noqa: E402
import store  # noqa: E402
from machine_types import TYPES  # noqa: E402
from extract import extract  # noqa: E402
from wikitext import clean, links, summary, templates, render  # noqa: E402

CATS = ["cars", "motorcycles", "trucks", "buses", "vans", "construction", "agriculture", "mining",
        "material-handling", "military", "special",
        "airliners", "private", "transport", "military-aircraft", "aircraft", "helicopters", "drones",
        "missiles", "rail", "space"]
SHARD = 200


def fetch_pages(found, later=frozenset(), latest=frozenset()):
    """Batches of 50: wikitext, short description, Wikidata id, free page image. Extract as we go."""
    base = sorted(t for t, h in found.items() if t not in later and t not in latest and any(not x.startswith("type:") for x in h))
    # hand-picked pages go in their own batches so the cached batches above stay valid
    extra = sorted(set(found) - set(base) - later - latest)
    records = {}
    batches = list(chunks(base, 50)) + list(chunks(extra, 50)) + list(chunks(sorted(later), 50)) + list(chunks(sorted(latest), 50))
    for i, batch in enumerate(batches):
        pages = {}
        for data in query_all(EN, {"titles": "|".join(batch), "prop": "revisions|pageimages|pageprops",
                                   "rvprop": "content", "rvslots": "main", "piprop": "name",
                                   "pilicense": "free", "pilimit": "50",
                                   "ppprop": "wikibase_item|wikibase-shortdesc|disambiguation"}):
            for pg in data["query"].get("pages", []):
                pages.setdefault(pg["title"], {}).update(pg)
        for title, pg in pages.items():
            if title not in found or "revisions" not in pg:
                continue
            props = pg.get("pageprops", {})
            if "disambiguation" in props:
                continue
            text = pg["revisions"][0]["slots"]["main"]["content"]
            desc = props.get("wikibase-shortdesc")
            if not desc:
                m = re.search(r"\{\{\s*short description\s*\|([^{}|]+)", text, re.I)
                desc = m.group(1).strip() if m else None
            try:
                r = extract(title, text, desc, found[title])
                if r:
                    r["summary"] = summary(text)
            except Exception as ex:  # one malformed article must not stop the run
                log(f"  parse failed for {title}: {ex!r}")
                continue
            if r:
                r.update(title=title, qid=props.get("wikibase_item"), pageimage=pg.get("pageimage"),
                         length=len(text))
                records[title] = r
        if i % 20 == 0 or i == len(batches) - 1:
            log(f"pages {i + 1}/{len(batches)} batches, {len(records)} vehicles (net {stats['net']})")
    return records


def add_types(found):
    wanted = {t: c for c, ts in TYPES.items() for t in ts}
    for batch in chunks(sorted(wanted), 50):
        q = call(EN, {"action": "query", "titles": "|".join(batch), "redirects": "1"})["query"]
        moved = {r["from"]: r["to"] for r in q.get("redirects", [])}
        missing = {p["title"] for p in q.get("pages", []) if p.get("missing")}
        for t in batch:
            target = moved.get(t, t)
            if target not in missing:
                found.setdefault(target, set()).add("type:" + wanted[t])


def claim_ids(ent, prop):
    out = []
    for c in ent.get("claims", {}).get(prop, []):
        v = c.get("mainsnak", {}).get("datavalue", {}).get("value")
        if v is not None and c.get("rank") != "deprecated":
            out.append(v["id"] if isinstance(v, dict) and "id" in v else v)
    return out


def wikidata(records):
    qids = sorted({r["qid"] for r in records.values() if r["qid"]})
    ents = store.load("entities")
    for i, batch in enumerate(chunks([q for q in qids if q not in ents], 50)):
        data = call(WD, {"action": "wbgetentities", "ids": "|".join(batch), "props": "claims|sitelinks"})
        for q, e in data.get("entities", {}).items():
            claims = {p: e.get("claims", {}).get(p, []) for p in ("P31", "P176", "P495", "P18")}
            ents[q] = {"claims": claims, "n": len(e.get("sitelinks", {}))}
        if i % 20 == 0:
            store.save("entities", ents)
            log(f"wikidata batch {i + 1}")
    store.save("entities", ents)
    want = sorted({q for r in records.values() for p in ("P176", "P495")
                   for q in claim_ids(ents.get(r["qid"], {}), p)[:1]})
    labels = store.load("labels")
    for batch in chunks([q for q in want if q not in labels], 50):
        data = call(WD, {"action": "wbgetentities", "ids": "|".join(batch), "props": "labels", "languages": "en"})
        for q, e in data.get("entities", {}).items():
            lab = e.get("labels", {}).get("en")
            labels[q] = lab["value"] if lab else None
    store.save("labels", labels)
    return ents, {q: v for q, v in labels.items() if v}


NOT_MODEL_P31 = {"Q4830453", "Q786820", "Q6881511", "Q891723", "Q431289", "Q5", "Q4167410", "Q13406463",
                 "Q11424", "Q7889"}  # business, carmaker, enterprise, company, brand, human, disambig, list, film, game

MAKER_ALIASES = {
    "mercedes": "Mercedes-Benz", "daimler-benz": "Mercedes-Benz", "vw": "Volkswagen",
    "volkswagen group": "Volkswagen", "bayerische motoren werke": "BMW", "bmw motorrad": "BMW",
    "general motors company": "General Motors", "gm": "General Motors", "ford motor": "Ford",
    "toyota motor": "Toyota", "honda motor": "Honda", "nissan motor": "Nissan",
    "mazda motor": "Mazda", "suzuki motor": "Suzuki", "yamaha motor": "Yamaha",
    "kawasaki heavy industries": "Kawasaki", "kawasaki heavy industries motorcycle & engine": "Kawasaki",
    "associated equipment": "AEC", "automobile dacia": "Dacia", "ducati motor holding": "Ducati",
    "byd auto": "BYD", "british motor": "BMC", "austin motor": "Austin", "cadillac motor": "Cadillac", "kawasaki motors": "Kawasaki", "hyundai motor": "Hyundai",
    "kia motors": "Kia", "tata": "Tata Motors", "chevrolet division": "Chevrolet", "fiat automobiles": "Fiat",
    "škoda auto": "Škoda", "renault s.a": "Renault", "volvo cars": "Volvo", "tesla motors": "Tesla",
    "caterpillar inc": "Caterpillar", "deere & company": "John Deere", "peugeot s.a": "Peugeot",
    "mitsubishi motors corporation": "Mitsubishi Motors", "mitsubishi": "Mitsubishi Motors",
}


COUNTRIES = ("United Kingdom|UK|United States|USA|US|Germany|West Germany|East Germany|France|Italy|Japan|China|"
             "India|Russia|Soviet Union|USSR|Sweden|South Korea|Spain|Brazil|Argentina|Australia|Canada|Mexico|"
             "Poland|Czechoslovakia|Czech Republic|Austria|Netherlands|Belgium|Turkey|Iran|England|Europe")


def norm_maker(name):
    if not name:
        return None
    n = re.sub(r"\s*\(.*?\)|\s*\[.*?\]", "", name)
    for part in n.split(";"):
        part = re.sub(rf"^\s*(?:{COUNTRIES})\s*:\s*", "", part).strip()
        if part and not re.fullmatch(rf"(?:{COUNTRIES})\s*:?", part):
            break
    else:
        return None
    n = part
    n = re.split(r"\s+(?:for|under|in cooperation|with)\s+|:", n)[0]
    n = re.sub(r",?\s+(?:Co\.?,?\s*Ltd\.?|Company(?:,? Limited)?|Corporation|Corp\.?|Incorporated|Inc\.?|"
               r"Limited|Ltd\.?|AG|GmbH|S\.p\.A\.?|S\.A\.?|plc|PLC|LLC|N\.V\.)(?=\s|$|,)", "", n)
    n = n.strip(" ,.&-–")
    n = re.sub(r"(?i)\s+motorcycles$|,.*$", "", n)
    if not n or len(n) > 45 or re.fullmatch(r"[\d–\-\s]+|various|multiple|see .*|unknown", n, re.I):
        return None
    return MAKER_ALIASES.get(n.lower(), n)


def maker_of(r, ent, labels):
    raw = r["manufacturer_raw"]
    raw = re.sub(r"<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>", "", raw, flags=re.S)
    # first link outside flag templates is the canonical maker article
    body = raw
    for a, b in reversed(list(templates(raw))):
        if raw[a + 2:b].lstrip().lower().startswith("flag"):
            body = body[:a] + body[b:]
    m = re.search(r"\[\[([^\]|#]+)(?:\|([^\]]*))?\]\]", body)
    v = clean(body)
    if m and v:
        first = v.split(";")[0]
        shown = links(m.group(0)).strip()
        if first.startswith(shown[:4]):
            target = m.group(1).strip()
            return norm_maker(shown if re.match(r"(List|History) ", target) else target)
    if v:
        return norm_maker(v)
    for q in claim_ids(ent, "P176")[:1]:
        return norm_maker(labels.get(q))
    return None


def strip_tags(s):
    s = re.sub(r"<style.*?</style>|<span[^>]*display:\s*none[^>]*>.*?</span>", "", s or "", flags=re.S)
    s = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()
    s = re.sub(r"\s*\(\s*talk.*?\)\s*$", "", s)
    return s[:120] or None


def norm_file(name):
    n = name.replace("_", " ").strip()
    return n[:1].upper() + n[1:]


def commons(files):
    """File name -> attribution record, only for free files hosted on Commons."""
    known = store.load("images")  # file -> record, or null when unusable
    batches = list(chunks(sorted(f for f in files if f not in known), 50))
    for i, batch in enumerate(batches):
        renamed, pages = {}, []
        for data in query_all(COMMONS, {"titles": "|".join("File:" + f for f in batch), "prop": "imageinfo",
                                        "iiprop": "url|extmetadata|mime", "iiurlwidth": "500",
                                        "iiextmetadatafilter": "Artist|LicenseShortName|NonFree|Credit"}):
            for n in data["query"].get("normalized", []):
                renamed[n["to"]] = n["from"]
            pages += data["query"].get("pages", [])
        for pg in pages:
            info = (pg.get("imageinfo") or [None])[0]
            if not info or not info.get("thumburl") or not info.get("mime", "").startswith("image/"):
                continue
            meta = {k: v.get("value") for k, v in info.get("extmetadata", {}).items()}
            lic = strip_tags(str(meta.get("LicenseShortName") or ""))
            if not lic or str(meta.get("NonFree", "")).lower() == "true" or re.search(r"fair use|non-free", lic, re.I):
                continue
            title = renamed.get(pg["title"], pg["title"])
            url = info["thumburl"].split("?utm_")[0]
            known[norm_file(title.split(":", 1)[1])] = {
                "url": url, "page": info["descriptionurl"],
                "author": strip_tags(str(meta.get("Artist") or meta.get("Credit") or "")), "license": lic}
        for f in batch:
            known.setdefault(f, None)
        if i % 20 == 0 or i == len(batches) - 1:
            store.save("images", known)
            log(f"commons {i + 1}/{len(batches)} batches")
    return {f: known[f] for f in files if known.get(f)}


def slugify(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s.replace("&", " and ").replace("+", " plus ")).strip("-")


BAD_IMAGE = re.compile(r"logo|wordmark|emblem|badge|flag of|\.svg$|symbol|question[_ ]book|placeholder|"
                       r"no[_ ]image|replace[_ ]this", re.I)


NOT_A_MODEL = re.compile(
    r"championship|\bseason\b|rookies cup|isle of man tt|^\d{4}\b.*\b(race|rally|cup|grand prix|trophy)\b"
    r"|^list of|\bengine$|\bracing team$|^(19|20)\d\d\b.*\bTT$", re.I)


def build(records, ents, labels, out):
    for t in list(records):
        if NOT_A_MODEL.search(t):
            del records[t]
            continue
        e = ents.get(records[t]["qid"], {})
        if set(claim_ids(e, "P31")) & NOT_MODEL_P31:
            del records[t]
    # a page with neither specs nor years is not useful and is the likeliest false positive
    for t in list(records):
        r = records[t]
        if not r["specs"] and (r["box"] or not r["summary"]):
            del records[t]

    wanted = {}
    for t, r in records.items():
        e = ents.get(r["qid"], {})
        cands = [r["image"], r["pageimage"]] + claim_ids(e, "P18")[:1]
        r["files"] = [norm_file(urllib.parse.unquote(c)) for c in cands if c and not BAD_IMAGE.search(c)]
        if r["files"]:
            wanted[t] = r["files"][0]
    images = commons(set(wanted.values()))
    # second pass for pages whose first choice is not a free Commons file
    retry = {f for r in records.values() if r["files"] and r["files"][0] not in images for f in r["files"][1:]}
    images.update(commons(retry - set(images)))

    ids, items = set(), []
    for t in sorted(records):
        r = records[t]
        e = ents.get(r["qid"], {})
        base = slugify(t) or slugify(r["qid"] or "item")
        i, n = base, 2
        while i in ids:
            i, n = f"{base}-{n}", n + 1
        ids.add(i)
        maker = maker_of(r, e, labels)
        country = regions.normalise(r.get("origin")) or regions.normalise(
            next((labels[q] for q in claim_ids(e, "P495")[:1] if q in labels), None))
        img = next((images[f] for f in r["files"] if f in images), None)
        items.append({"id": i, "title": t, "cat": r["cat"], "maker": maker, "r": r, "img": img,
                      "country": country, "p": e.get("n", 0) * 1000 + min(999, r["length"] // 200)})

    # unify maker spelling by the most common form
    forms = {}
    for it in items:
        if it["maker"]:
            forms.setdefault(slugify(it["maker"]) or it["maker"], {}).setdefault(it["maker"], 0)
            forms[slugify(it["maker"]) or it["maker"]][it["maker"]] += 1
    canon = {k: max(v, key=v.get) for k, v in forms.items()}
    for it in items:
        if it["maker"]:
            it["maker"] = canon[slugify(it["maker"]) or it["maker"]]

    regions.fill_countries(items)

    for sub in ("index", "detail", "interest"):
        shutil.rmtree(os.path.join(out, sub), ignore_errors=True)

    def dump(rel, obj):
        path = os.path.join(out, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))

    summary_cats = []
    for cat in CATS:
        group = sorted((x for x in items if x["cat"] == cat), key=lambda x: (-x["p"], x["title"]))
        index, shards = [], {}
        for n, it in enumerate(group):
            r, s = it["r"], n // SHARD
            it["shard"] = s
            index.append({"id": it["id"], "n": it["title"], "m": it["maker"], "y": r["y"], "e": r["e"],
                          "t": r["type"], "o": it["country"], "img": it["img"]["url"] if it["img"] else None, "s": s, "p": it["p"]})
            shards.setdefault(s, {})[it["id"]] = {
                "summary": r["summary"], "specs": r["specs"], "image": it["img"],
                "source": {"title": it["title"], "url": "https://en.wikipedia.org/wiki/" +
                           urllib.parse.quote(it["title"].replace(" ", "_"), safe="/:(),'!*-._~")},
                "country": it["country"]}
        dump(f"index/{cat}.json", index)
        for s, recs in shards.items():
            dump(f"detail/{cat}/{s}.json", recs)
        summary_cats.append({"id": cat, "count": len(group), "withImage": sum(1 for x in group if x["img"]),
                             "withSpecs": sum(1 for x in group if x["r"]["specs"])})

    makers = {}
    for it in items:
        if it["maker"]:
            m = makers.setdefault(it["maker"], {"name": it["maker"], "slug": slugify(it["maker"]), "count": 0,
                                                "categories": set()})
            m["count"] += 1
            m["categories"].add(it["cat"])
    mlist = sorted(makers.values(), key=lambda m: (-m["count"], m["name"]))
    used = set()
    for m in mlist:
        base, n = m["slug"] or "maker", 2
        slug = base
        while slug in used:
            slug, n = f"{base}-{n}", n + 1
        used.add(slug)
        m["slug"] = slug
        m["categories"] = [c for c in CATS if c in m["categories"]]
    dump("makers.json", mlist)
    regions.write_home(items, CATS, dump)
    dump("manifest.json", {"generatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
                           "total": len(items), "categories": summary_cats, "makers": len(mlist)})
    regions.write_interest(items, CATS, ents, dump)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sample", type=int, default=0, help="N pages per source, for a quick check")
    ap.add_argument("--out", default=os.path.join(ROOT, "..", "public", "data"))
    args = ap.parse_args()
    found = discover(args.sample)
    if args.sample:
        keep = {}
        counts = {}
        for t in sorted(found):
            h = min(found[t])
            if counts.get(h, 0) < args.sample:
                counts[h] = counts.get(h, 0) + 1
                keep[t] = found[t]
        found = keep
    add_types(found)
    later = set()
    for title, hints in discover_new(args.sample and 5).items():
        if title not in found:
            later.add(title)
        found.setdefault(title, set()).update(hints)
    latest = set()
    for title, hints in discover_missiles(args.sample).items():
        if title not in found:
            latest.add(title)
        found.setdefault(title, set()).update(hints)
    log(f"candidates: {len(found)}")
    records = fetch_pages(found, frozenset(later), frozenset(latest))
    ents, labels = wikidata(records)
    build(records, ents, labels, os.path.abspath(args.out))
    log(f"done. requests: {stats}")


if __name__ == "__main__":
    main()

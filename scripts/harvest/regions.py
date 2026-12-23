"""Country of origin, plus the per-country and per-language files the app personalises with."""
import re
from collections import Counter

from api import EN, WD, call, chunks, log, query_all
import store

ALIASES = {
    "united states of america": "United States", "usa": "United States", "us": "United States",
    "u.s": "United States", "america": "United States", "uk": "United Kingdom", "england": "United Kingdom",
    "great britain": "United Kingdom", "britain": "United Kingdom", "scotland": "United Kingdom",
    "people's republic of china": "China", "west germany": "Germany", "east germany": "Germany",
    "nazi germany": "Germany", "german empire": "Germany", "ussr": "Soviet Union / Russia",
    "soviet union": "Soviet Union / Russia", "russia": "Soviet Union / Russia",
    "russian empire": "Soviet Union / Russia", "empire of japan": "Japan", "czechia": "Czech Republic",
    "czechoslovakia": "Czech Republic", "kingdom of italy": "Italy", "republic of korea": "South Korea",
}
COUNTRIES = ["United States", "United Kingdom", "Germany", "France", "Italy", "Japan", "China", "India",
             "Soviet Union / Russia", "Sweden", "South Korea", "Spain", "Brazil", "Argentina", "Australia",
             "Canada", "Mexico", "Poland", "Czech Republic", "Austria", "Netherlands", "Belgium", "Turkey",
             "Iran", "Switzerland", "Israel", "South Africa", "Ukraine", "Romania", "Hungary", "Malaysia",
             "Indonesia", "Pakistan", "Taiwan", "Norway", "Denmark", "Finland", "Portugal", "Serbia",
             "Yugoslavia", "New Zealand", "Slovenia", "Slovakia", "Croatia", "Belarus", "Vietnam", "Thailand",
             "Egypt", "United Arab Emirates", "Philippines", "Sri Lanka", "Greece", "Bulgaria", "North Korea"]

# Well-known makers, for records whose article states no country
MAKERS = {
    "United States": "Ford|Chevrolet|General Motors|Dodge|Jeep|Cadillac|Tesla|Buick|Chrysler|Harley-Davidson|Indian Motorcycle|Caterpillar|John Deere|Boeing|Lockheed|Lockheed Martin|Cessna|Piper|Beechcraft|Sikorsky|Bell|Gulfstream|Northrop|Grumman|McDonnell Douglas|Douglas|SpaceX|Freightliner|Peterbilt|Kenworth|GMC|Oshkosh",
    "Japan": "Toyota|Honda|Nissan|Mazda|Suzuki|Yamaha|Kawasaki|Mitsubishi Motors|Subaru|Isuzu|Hino|Komatsu|Kubota|Daihatsu|Lexus|Hitachi|Nippon Sharyo",
    "Germany": "BMW|Mercedes-Benz|Volkswagen|Audi|Porsche|Opel|MAN|Liebherr|Claas|Siemens|Messerschmitt|Heinkel|Junkers|Fendt|Setra",
    "United Kingdom": "Jaguar|Land Rover|Rolls-Royce|Bentley|Aston Martin|McLaren|Triumph|BSA|Norton|Leyland|Dennis|Alexander Dennis|JCB|Avro|de Havilland|Hawker|Supermarine|Westland|Lotus|MG",
    "Italy": "Fiat|Ferrari|Lamborghini|Alfa Romeo|Maserati|Lancia|Ducati|Moto Guzzi|Aprilia|Iveco|Piaggio|Pagani|Agusta|AgustaWestland",
    "France": "Renault|Peugeot|Citroën|Bugatti|Dassault|Airbus Helicopters|Aérospatiale|Eurocopter|Alstom",
    "India": "Tata Motors|Mahindra|Ashok Leyland|Bajaj|Hero MotoCorp|TVS|Royal Enfield|Maruti Suzuki|Hindustan Motors|Force Motors|Eicher|Hindustan Aeronautics|HAL|Ola Electric|Ather",
    "China": "BYD|Geely|Chery|SAIC|Great Wall Motor|Changan|FAW|Dongfeng|Yutong|Sany|XCMG|Nio|Xpeng|Comac|CRRC|JAC",
    "South Korea": "Hyundai|Kia|Daewoo|SsangYong|Genesis",
    "Sweden": "Volvo|Scania|Saab|Koenigsegg", "Soviet Union / Russia": "Lada|GAZ|UAZ|KamAZ|Sukhoi|Mikoyan|Mil|Kamov|Tupolev|Ilyushin|Antonov|BelAZ",
}
MAKER_COUNTRY = {m.lower(): c for c, ms in MAKERS.items() for m in ms.split("|")}


def normalise(value):
    """First recognised country in a free-text value, or None."""
    for part in re.split(r"[;,/]| and ", value or ""):
        part = re.sub(r"\(.*?\)", "", part).strip(" .")
        name = ALIASES.get(part.lower(), part)
        if name in COUNTRIES or name == "Soviet Union / Russia":
            return name
    return None


def fill_countries(items):
    seen = {}
    for it in items:
        if it["maker"] and it["country"]:
            seen.setdefault(it["maker"], Counter())[it["country"]] += 1
    for it in items:
        if it["country"] or not it["maker"]:
            continue
        known = MAKER_COUNTRY.get(it["maker"].lower())
        if not known:
            tally = seen.get(it["maker"])
            if tally:
                top, n = tally.most_common(1)[0]
                if n >= 2 and n / sum(tally.values()) >= 0.6:
                    known = top
        it["country"] = known


def entry(it):
    r = it["r"]
    return {"id": it["id"], "n": it["title"], "m": it["maker"], "y": r["y"], "e": r["e"], "t": r["type"],
            "o": it["country"], "img": it["img"]["url"] if it["img"] else None, "s": it["shard"], "p": it["p"],
            "c": it["cat"]}


def write_home(items, cats, dump):
    """Small file for the home page: best of each category, overall and per country of origin."""
    shots = sorted((x for x in items if x["img"]), key=lambda x: (-x["p"], x["title"]))
    top = {c: [entry(x) for x in shots if x["cat"] == c][:12] for c in cats}
    local = {}
    for x in shots:
        if x["country"]:
            per = local.setdefault(x["country"], {}).setdefault(x["cat"], [])
            if len(per) < 8:
                per.append(entry(x))
    dump("home.json", {"photos": len(shots), "top": top, "local": local})


LANGS = ["hi", "de", "fr", "es", "pt", "it", "ja", "zh", "ru"]
PER_CATEGORY = 120


def write_interest(items, cats, ents, dump):
    """Recent article views in each language edition, for the most popular entries of each category."""
    top = []
    for c in cats:
        top += sorted((x for x in items if x["cat"] == c and x["r"]["qid"]), key=lambda x: -x["p"])[:PER_CATEGORY]
    qids = sorted({x["r"]["qid"] for x in top})
    links = store.load("sitelinks")
    for batch in chunks([q for q in qids if q not in links], 50):
        data = call(WD, {"action": "wbgetentities", "ids": "|".join(batch), "props": "sitelinks",
                         "sitefilter": "|".join(l + "wiki" for l in LANGS)})
        for q, e in data.get("entities", {}).items():
            links[q] = {k[:-4]: v["title"] for k, v in e.get("sitelinks", {}).items()}
    store.save("sitelinks", links)
    for lang in LANGS:
        titles = {links[x["r"]["qid"]][lang]: x["id"] for x in top if lang in links.get(x["r"]["qid"], {})}
        views = store.load("views-" + lang)
        api = f"https://{lang}.wikipedia.org/w/api.php"
        try:
            for i, batch in enumerate(chunks(sorted(t for t in titles if t not in views), 50)):
                for data in query_all(api, {"titles": "|".join(batch), "prop": "pageviews", "pvipdays": "60"}):
                    for pg in data["query"].get("pages", []):
                        if "pageviews" in pg:
                            views[pg["title"]] = sum(v or 0 for v in pg["pageviews"].values())
                if i % 10 == 0:
                    store.save("views-" + lang, views)
                    log(f"views {lang}: batch {i + 1}")
        except RuntimeError as ex:  # keep what we have; a rerun resumes
            log(f"views {lang} stopped: {ex}")
        store.save("views-" + lang, views)
        out = {i: views[t] for t, i in titles.items() if views.get(t)}
        dump(f"interest/{lang}.json", out)
        log(f"interest {lang}: {len(out)}")

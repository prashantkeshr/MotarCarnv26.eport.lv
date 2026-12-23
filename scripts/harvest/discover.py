"""Candidate article titles: infobox transclusions plus category trees."""
import re

from api import EN, log, query_all

INFOBOXES = ["Infobox automobile", "Infobox motorcycle", "Infobox electric vehicle", "Infobox bus",
             "Infobox tractor"]

# Infobox weapon is mostly firearms: ask the search index for the vehicle ones only
WEAPON_VEHICLES = 'hastemplate:"Infobox weapon" insource:"is_vehicle yes"'
NOT_VEHICLES = " ".join(f'-hastemplate:"Infobox {x}"' for x in (
    "company", "person", "military conflict", "settlement", "aircraft type", "film", "ship characteristics"))

# category -> app category hint
SEEDS = {
    "Tractors": "agriculture", "Combine harvesters": "agriculture", "Agricultural machinery": "agriculture",
    "Harvesters": "agriculture",
    "Construction equipment": "construction", "Engineering vehicles": "construction",
    "Excavators": "construction", "Bulldozers": "construction", "Cranes (machines)": "construction",
    "Mining equipment": "mining", "Haul trucks": "mining",
    "Material-handling equipment": "material-handling",
    "Fire service vehicles": "special", "Ambulances": "special", "Police vehicles": "special",
    "Emergency vehicles": "special", "Snowplows": "special",
    "Trucks": "trucks", "Buses by manufacturer": "buses", "Low-floor buses": "buses",
    "Coaches (bus)": "buses", "Trolleybuses": "buses",
    "Vans": "vans", "Pickup trucks": "vans",
    "Motor scooters": "motorcycles", "Motorcycles": "motorcycles",
    "Military trucks": "military", "Armoured fighting vehicles by country": "military",
}

# Added later. Their titles are fetched in separate batches, so earlier cached batches stay valid.
NEW_BOXES = ["Infobox aircraft", "Infobox locomotive", "Infobox train", "Infobox rocket"]

# title search -> category, for individual machine models that have no infobox or category
MODEL_SEARCHES = {
    "intitle:Caterpillar": "construction", "intitle:Komatsu": "construction", "intitle:Liebherr": "construction",
    "intitle:JCB": "construction", "intitle:Terex": "construction", "intitle:Bucyrus": "mining",
    "intitle:BelAZ": "mining", "intitle:Euclid truck": "mining", "intitle:Bagger excavator": "mining",
    "intitle:Marion shovel": "mining", "intitle:LeTourneau": "construction", "intitle:Volvo loader": "construction",
    "intitle:Hyster": "material-handling", "intitle:Linde forklift": "material-handling",
    "intitle:Kalmar straddle": "material-handling", "intitle:Manitou": "material-handling",
}
NOT_MODEL_TITLE = re.compile(r"\b(engine|company|Limited|Inc|Group|Industries|Aerospace|Academy|song|Prize|Classic|"
                             r"Championship|disambiguation|F\.?C|team|Cup)\b")


def discover_new(sample=0):
    found = {}
    for box in NEW_BOXES:
        n = 0
        for data in query_all(EN, {"list": "embeddedin", "eititle": "Template:" + box, "einamespace": "0",
                                   "eifilterredir": "nonredirects",
                                   "eilimit": str(min(sample, 500) if sample else 500)}):
            for p in data["query"]["embeddedin"]:
                found.setdefault(p["title"], set()).add(box)
                n += 1
            if sample:
                break
        log(f"{box}: {n}")
    for search, cat in MODEL_SEARCHES.items():
        for data in query_all(EN, {"list": "search", "srsearch": search, "srnamespace": "0",
                                   "srlimit": "50", "srinfo": "", "srprop": ""}):
            for m in data["query"]["search"]:
                t = m["title"]
                if re.search(r"\d|series", t) and not NOT_MODEL_TITLE.search(t):
                    found.setdefault(t, set()).add("model:" + cat)
            break
    return found


def discover_missiles(sample=0):
    found = {}
    for data in query_all(EN, {"list": "search", "srsearch": 'hastemplate:"Infobox weapon" insource:"is_missile yes"',
                               "srnamespace": "0", "srlimit": "12" if sample else "500", "srinfo": "", "srprop": ""}):
        for m in data["query"]["search"]:
            found.setdefault(m["title"], set()).add("missile")
        if sample:
            break
    log(f"missiles: {len(found)}")
    return found


def discover(sample=0):
    """-> {title: set(hints)}"""
    found = {}
    for box in INFOBOXES:
        n = 0
        for data in query_all(EN, {"list": "embeddedin", "eititle": "Template:" + box, "einamespace": "0",
                                   "eifilterredir": "nonredirects",
                                   "eilimit": str(min(sample, 500) if sample else 500)}):
            for p in data["query"]["embeddedin"]:
                found.setdefault(p["title"], set()).add(box)
                n += 1
            if sample:
                break
        log(f"{box}: {n}")

    n = 0
    for data in query_all(EN, {"list": "search", "srsearch": WEAPON_VEHICLES, "srnamespace": "0",
                               "srlimit": "12" if sample else "500", "srinfo": "", "srprop": ""}):
        for m in data["query"]["search"]:
            found.setdefault(m["title"], set()).add("Infobox weapon")
            n += 1
        if sample:
            break
    log(f"Infobox weapon (vehicles): {n}")

    # deepcat: walks the category tree server-side, so a whole tree costs a request or two
    for seed, hint in SEEDS.items():
        n = 0
        for data in query_all(EN, {"list": "search", "srsearch": f'deepcat:"{seed}" {NOT_VEHICLES}', "srnamespace": "0",
                                   "srlimit": "50" if sample else "500", "srinfo": "", "srprop": ""}):
            if "warnings" in data:
                log(f"  deepcat warning for {seed}: {data['warnings']}")
            for m in data["query"]["search"]:
                found.setdefault(m["title"], set()).add("cat:" + hint)
                n += 1
            if sample:
                break
        log(f"Category {seed}: {n}")

    for t in list(found):
        if re.match(r"^(List|Lists|Comparison|Timeline|Index|Outline|Glossary|History) of\b", t):
            del found[t]
    return found

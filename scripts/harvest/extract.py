"""Decide whether a page is a vehicle model, classify it and pull specs out of its infoboxes."""
import datetime
import re

from wikitext import clean, infoboxes, parse_template, templates

THIS_YEAR = datetime.date.today().year

# (group, label, [param names]) in display order
FIELDS = [
    ("Overview", "Manufacturer", ["manufacturer", "builder"]),
    ("Overview", "National origin", ["national_origin", "country-origin"]),
    ("Overview", "Role", ["aircraft_type", "function", "stocktype", "power_type"]),
    ("Overview", "First flight", ["first_flight", "first"]),
    ("Overview", "Introduced", ["introduction", "yearservice", "first_run"]),
    ("Overview", "Built", ["build_date", "yearconstruction"]),
    ("Overview", "Status", ["status"]),
    ("Overview", "Primary user", ["primary_user"]),
    ("Overview", "Operator", ["operator"]),
    ("Overview", "Also called", ["aka", "also_called"]),
    ("Overview", "Production", ["production", "production_date"]),
    ("Overview", "Model years", ["model_years"]),
    ("Overview", "Assembly", ["assembly"]),
    ("Overview", "Designer", ["designer"]),
    ("Overview", "Class", ["class"]),
    ("Overview", "Type", ["type"]),
    ("Overview", "Body style", ["body_style", "body", "body_styles"]),
    ("Overview", "Layout", ["layout"]),
    ("Overview", "Platform", ["platform", "chassis_type"]),
    ("Overview", "Predecessor", ["predecessor"]),
    ("Overview", "Successor", ["successor"]),
    ("Overview", "Related", ["related"]),
    ("Overview", "Parent company", ["parent_company"]),
    ("Overview", "In service", ["service"]),
    ("Overview", "Number built", ["number", "number_built", "built", "numberbuilt", "total_produced"]),
    ("Overview", "Unit cost", ["unit_cost", "price"]),
    ("Powertrain", "Engine", ["engine", "engines"]),
    ("Powertrain", "Displacement", ["displacement"]),
    ("Powertrain", "Bore × stroke", ["bore_stroke"]),
    ("Powertrain", "Compression ratio", ["compression"]),
    ("Powertrain", "Power", ["power", "engine_power", "power_output", "poweroutput"]),
    ("Powertrain", "Torque", ["torque"]),
    ("Powertrain", "Electric motor", ["motor", "electric_motor"]),
    ("Powertrain", "Hybrid drivetrain", ["hybrid_drivetrain"]),
    ("Powertrain", "Battery", ["battery"]),
    ("Powertrain", "Transmission", ["transmission"]),
    ("Powertrain", "Ignition", ["ignition"]),
    ("Powertrain", "Drive", ["drive"]),
    ("Performance", "Top speed", ["top_speed", "speed", "max_speed", "maxspeed"]),
    ("Performance", "Power/weight", ["pw_ratio"]),
    ("Performance", "Range", ["range", "electric_range", "vehicle_range"]),
    ("Performance", "Fuel consumption", ["fuel_consumption", "fuel_economy"]),
    ("Performance", "Charging", ["charging"]),
    ("Performance", "Suspension", ["suspension"]),
    ("Performance", "Brakes", ["brakes"]),
    ("Performance", "Tyres", ["tires", "tyres"]),
    ("Dimensions", "Wheelbase", ["wheelbase"]),
    ("Dimensions", "Length", ["length"]),
    ("Dimensions", "Width", ["width"]),
    ("Dimensions", "Height", ["height"]),
    ("Dimensions", "Seat height", ["seat_height"]),
    ("Dimensions", "Ground clearance", ["clearance", "ground_clearance"]),
    ("Dimensions", "Rake, trail", ["rake_trail"]),
    ("Dimensions", "Weight", ["weight", "loco_weight", "mass"]),
    ("Dimensions", "Kerb weight", ["curb_weight", "kerb_weight", "wet_weight"]),
    ("Dimensions", "Dry weight", ["dry_weight"]),
    ("Dimensions", "Fuel capacity", ["fuel_capacity"]),
    ("Dimensions", "Diameter", ["diameter"]),
    ("Dimensions", "Track gauge", ["gauge"]),
    ("Performance", "Tractive effort", ["tractive_effort"]),
    ("Capacity & equipment", "Stages", ["stages"]),
    ("Capacity & equipment", "Guidance", ["guidance"]),
    ("Capacity & equipment", "Launch platform", ["launch_platform"]),
    ("Capacity & equipment", "Launches", ["launches"]),
    ("Capacity & equipment", "Capacity", ["capacity", "passengers"]),
    ("Capacity & equipment", "Doors", ["doors"]),
    ("Capacity & equipment", "Floor type", ["floor_type", "floor type"]),
    ("Capacity & equipment", "Crew", ["crew"]),
    ("Capacity & equipment", "Armour", ["armour", "armor"]),
    ("Capacity & equipment", "Main armament", ["primary_armament"]),
    ("Capacity & equipment", "Secondary armament", ["secondary_armament"]),
]
TECH = {l for g, l, _ in FIELDS if g != "Overview"}
VEHICLE_BOXES = ("infobox aircraft type", "infobox aircraft begin", "infobox locomotive", "infobox train",
                 "infobox rocket", "infobox automobile", "infobox motorcycle", "infobox electric vehicle", "infobox bus",
                 "infobox tractor", "infobox weapon", "infobox vehicle", "infobox product",
                 "infobox machine", "infobox bus model", "infobox truck")

NOT_DESC = re.compile(
    r"\b(company|marque|brand|automaker|manufacturer of|conglomerate|subsidiary|dealership|"
    r"engine(?! (?:pumper|company))|transmission|gearbox|list|disambiguation|"
    r"video game|film|television|song|album|novel|person|engineer|businessman|designer\b|driver\b|politician|"
    r"racing team|race\b|championship|grand prix|museum|human settlement|village|locomotive|"
    r"train\b|tram\b|aircraft|airplane|helicopter|ship\b|boat\b|submarine|rifle|pistol|missile(?! carrier)|"
    r"cartridge|grenade|technique|system of|component|device used|organisation|organization|"
    r"fictional|toy\b)\b", re.I)
VEHICLE_WORD = re.compile(
    r"\b(car|automobile|vehicle|truck|lorry|bus|coach|van|pickup|motorcycle|scooter|moped|tractor|"
    r"harvester|excavator|bulldozer|loader|grader|roller|crane|forklift|hauler|dumper|tank|carrier|"
    r"suv|sedan|hatchback|coup[eé]|roadster|minivan|mpv|crossover|trolleybus|ambulance|fire engine|"
    r"snowplow|model|series)s?\b", re.I)


def has(rx, s):
    return bool(re.search(rx, s, re.I))


def years(text):
    return [int(x) for x in re.findall(r"(?<![\d,.$£€¥])(1[89]\d\d|20\d\d)(?!\d|,\d|\s*(?:cc|kg|mm|units|hp))", text)
            if 1870 <= int(x) <= THIS_YEAR + 2]


def year_span(*values):
    for v in values:
        if not v:
            continue
        ys = years(v)
        if ys:
            ongoing = has(r"\bsince\b|\bpresent\b|\bcurrent\b|\bongoing\b|[–-]\s*(?:$|;|\()", v)
            y = min(ys)
            e = None if ongoing else max(ys)
            # a single start year with no end marker is not evidence of an end
            if e == y and not has(r"^\D*\d{4}\D*$", v):
                e = None
            return y, e
    return None, None


def lead_boxes(text):
    """Primary infobox params (with embedded modules) and the latest generation's infobox."""
    primary, extra, gens = None, {}, []
    for name, params, head in infoboxes(text):
        if primary is None:
            if is_vehicle_box(name):
                primary = (name, params, head)
        elif head == primary[2]:
            for k, v in params.items():
                extra.setdefault(k, v)
        elif name.startswith(("infobox automobile", "infobox motorcycle", "infobox electric")):
            gens.append((head, params))
    if primary:
        for k, v in extra.items():
            if not primary[1].get(k):
                primary[1][k] = v
    return primary, gens


# "Infobox aircraft" must match exactly: "aircraft occurrence", "aircraft career" etc. are not models
def is_vehicle_box(name):
    return name == "infobox aircraft" or name.startswith(VEHICLE_BOXES)


# (group, label, [(param, unit)], ...) for the {{Aircraft specs}} template in the article body
AIR = [
    ("Capacity & equipment", "Crew", [("crew", "")]),
    ("Capacity & equipment", "Capacity", [("capacity", "")]),
    ("Dimensions", "Length", [("length m", "m"), ("length ft", "ft")]),
    ("Dimensions", "Wingspan", [("span m", "m"), ("span ft", "ft")]),
    ("Dimensions", "Rotor diameter", [("rot dia m", "m"), ("rot dia ft", "ft")]),
    ("Dimensions", "Height", [("height m", "m"), ("height ft", "ft")]),
    ("Dimensions", "Wing area", [("wing area sqm", "m²"), ("wing area sqft", "sq ft")]),
    ("Dimensions", "Empty weight", [("empty weight kg", "kg"), ("empty weight lb", "lb")]),
    ("Dimensions", "Max takeoff weight", [("max takeoff weight kg", "kg"), ("max takeoff weight lb", "lb")]),
    ("Dimensions", "Fuel capacity", [("fuel capacity", "")]),
    ("Performance", "Top speed", [("max speed kmh", "km/h"), ("max speed kts", "kn"), ("max speed mph", "mph"), ("max speed mach", "Mach")]),
    ("Performance", "Cruise speed", [("cruise speed kmh", "km/h"), ("cruise speed kts", "kn"), ("cruise speed mph", "mph")]),
    ("Performance", "Range", [("range km", "km"), ("range nmi", "nmi"), ("range miles", "mi")]),
    ("Performance", "Service ceiling", [("ceiling m", "m"), ("ceiling ft", "ft")]),
]


AIR_CATS = ("airliners", "private", "transport", "military-aircraft", "aircraft", "helicopters", "drones")


def aircraft_specs(text):
    for a, b in templates(text):
        src = text[a:b]
        if not re.match(r"\{\{\s*aircraft[ _-]specs", src, re.I):
            continue
        _, _, p = parse_template(src)
        out = []
        for group, label, keys in AIR:
            for k, unit in keys:
                v = clean(p[k]) if p.get(k) else None
                if v:
                    out.append({"group": group, "label": label, "value": f"{v} {unit}".strip()})
                    break
        name = clean(p["eng1 name"]) if p.get("eng1 name") else None
        kind = clean(p["eng1 type"]) if p.get("eng1 type") else None
        if name or kind:
            n = clean(p.get("eng1 number", "")) or "1"
            power = next((f"{clean(p[k])} {u}" for k, u in (("eng1 kn", "kN"), ("eng1 kw", "kW"), ("eng1 shp", "shp"),
                          ("eng1 hp", "hp"), ("eng1 lbf", "lbf")) if p.get(k) and clean(p[k])), None)
            value = f"{n} × " + " ".join(x for x in (name, kind) if x) + (f", {power} each" if power else "")
            out.append({"group": "Powertrain", "label": "Engine", "value": value})
        return out
    return []


def specs_from(params):
    out = []
    for group, label, keys in FIELDS:
        for k in keys:
            if params.get(k):
                v = clean(params[k])
                if v and v.lower() not in ("yes", "no", "see below", "see text", "n/a", "unknown", "tba"):
                    out.append({"group": group, "label": label, "value": v})
                    break
    return out


def air_category(what, user):
    """Which part of aviation an aircraft article belongs to, from its role, description and main user."""
    military = has(r"\b(air force|navy|army|luftwaffe|air arm|marine corps|air corps|air service|naval)\b", user)
    if has(r"\b(unmanned|uav|ucav|drone|loitering munition|remotely piloted)", what):
        return "drones"
    if has(r"helicopter|rotorcraft|gyrocopter|autogyro|gyrodyne|tiltrotor", what):
        return "helicopters"
    if has(r"\b(cargo|freighter|airlifter|airlift|military transport|transport aircraft|transport plane)", what):
        return "transport"
    if has(r"\b(fighter|bomber|interceptor|attack aircraft|ground.attack|military|reconnaissance|maritime patrol|"
           r"air superiority|trainer|awacs|early warning|aerial refuel|gunship|strike aircraft|torpedo)", what):
        return "military-aircraft"
    if has(r"airliner|\bpassenger|regional jet|commuter aircraft", what):
        return "airliners"
    if has(r"business (jet|aircraft)|private|\blight (aircraft|airplane|utility)|general aviation|homebuilt|"
           r"ultralight|microlight|touring|sport(s)? (aircraft|plane)|glider|sailplane|utility aircraft|monoplane|biplane", what):
        return "military-aircraft" if military else "private"
    return "military-aircraft" if military else "aircraft"


def classify(title, box, p, desc, hints):
    """Return a CategoryId, or None if the page is not a vehicle/machine model."""
    val = lambda *k: " ".join(clean(p[x]) or "" for x in k if p.get(x))
    kind = val("class", "body_style", "body", "type")
    d = desc or ""
    both = d + " | " + kind
    head = both + " | " + title
    hint = {h[4:] for h in hints if h.startswith("cat:")}

    if re.match(r"(List|Lists|Comparison) of ", title) or has(r"\((?:company|brand|marque|engine|platform)\)", title):
        return None
    if "missile" in hints:
        return "missiles" if box and box.startswith("infobox weapon") else None
    types = [h[5:] for h in hints if h.startswith("type:")]
    if types:
        return types[0]
    if box and (box == "infobox aircraft" or box.startswith(("infobox aircraft type", "infobox aircraft begin"))):
        what = d + " | " + val("aircraft_type", "type") + " | " + title
        if has(r"\b(engine|accident|incident|airline|missile)\b", d):
            return None
        return air_category(what, val("primary_user"))
    if box and box.startswith(("infobox locomotive", "infobox train")):
        return "rail"
    if box and box.startswith("infobox rocket"):
        return "space"
    models = [h[6:] for h in hints if h.startswith("model:")]
    if models and box is None:
        bad = has(r"\b(company|person|engine|film|song|album|village|city|club|manufacturer of|player|footballer)\b", d)
        return None if bad or not (d and VEHICLE_WORD.search(d + " " + title + " shovel")) else models[0]
    # "... built by the German company Krupp": who made it says nothing about what it is
    d = re.sub(r"\s+(?:built |made |produced |manufactured )?by\b.*$", "", d)
    if d and NOT_DESC.search(d) and not (VEHICLE_WORD.search(d) and not has(
            r"\b(company|marque|brand|automaker|list|engine$|engine family|video game|film|person|platform|"
            r"manufacturer of)\b", d.replace("fire engine", "fire truck"))):
        return None
    if has(r"\b(car|vehicle|automobile) (platform|engine)\b|^(automotive|vehicle|car) (platform|engine)|"
           r"\bengine (family|series)\b|\b(company|manufacturer|marque|brand|automaker)$", d):
        return None

    if box and box.startswith("infobox weapon"):
        veh = has(r"yes", p.get("is_vehicle", "")) or has(
            r"\b(tank|armou?red|self-propelled (gun|howitzer|artillery|anti)|infantry fighting|personnel carrier|"
            r"military (truck|vehicle)|tankette|tank destroyer|reconnaissance vehicle|mrap|utility vehicle)", both)
        if not veh or has(r"anti-tank (rifle|missile|weapon|gun|grenade|mine|rocket)|\b(ship|aircraft|boat|"
                          r"submarine|train|locomotive)\b", both):
            return None
        return "military"

    if box is None:
        # no infobox at all: only accept model-designation titles described as a machine
        model = has(r"\b(tractor|harvester|excavator|bulldozer|loader|forklift|snow ?cat|fire engine)\b", d) and \
            has(r"produced|model|built|series of|american|soviet|tracked", desc or "") and \
            not has(r"manufacturer|brand|compan|type of|machine used|vehicle used", desc or "")
        if not (d and hint and (model or (re.search(r"\d", title) and VEHICLE_WORD.search(d)))):
            return None
    elif box.startswith(("infobox product", "infobox machine")):
        if not hint or has(r"attachment|tool|implement\b", d):
            return None

    if box and box.startswith("infobox motorcycle"):
        return "motorcycles"
    if has(r"\b(implement|attachment)\b", d):
        return None
    # body_style often lists every variant ("saloon; van"): only its first entry says what the model is
    body = (val("body_style", "body") or "").split(";")[0]
    main = " | ".join([d, val("class", "type").split(";")[0], body])
    named = main + " | " + title
    if has(r"\b(military|armou?red|army|battle tank|personnel carrier|infantry fighting|artillery tractor)\b", main):
        return "military"
    if has(r"\b(motorcycle|motor scooter|scooter|moped|motorbike|sport bike|sportbike|dirt bike)\b", main) \
            and not has(r"\b(car|cars)\b", d):
        return "motorcycles"
    if has(r"\b(fire (engine|truck|apparatus)|ambulance|police (car|vehicle)|snow ?(plow|plough|groomer|cat)|"
           r"street sweeper|rescue vehicle|emergency vehicle|popemobile|hearse|refuse truck|garbage truck)", named):
        return "special"
    if has(r"\b(forklift|fork-lift|telehandler|reach truck|pallet|material handler|container handler|"
           r"reach stacker|straddle carrier)\b", named):
        return "material-handling"
    if has(r"\b(mining|haul truck|ultra class|mine truck|off-highway|minetruck)\b", named) and not has(r"sport utility|\bcar\b", main):
        return "mining"
    if has(r"\b(tractor unit|semi-trailer truck|tractor-trailer)\b", named):
        return "trucks"
    if has(r"\b(excavator|bulldozer|backhoe|wheel loader|skid.steer|grader|road roller|crane|dragline|"
           r"construction (equipment|vehicle|machine)|dumper|paver|scraper|earthmov)", named):
        return "construction"
    if has(r"\b(tractor|combine harvester|harvester|agricultural|forwarder|sprayer|baler)\b", named):
        return "agriculture"
    if has(r"\b(bus|buses|trolleybus|motorcoach|minibus|midibus)\b", main) or (box and box.startswith("infobox bus")):
        if not has(r"\b(van|minivan|mpv)\b", main):
            return "buses"
    first = (val("class", "type").split(";")[0]) + " | " + body
    if box and box.startswith("infobox automobile") and has(r"\bsuv\b|crossover|sport utility", first):
        return "cars"
    if has(r"pickup|pick-up|\bvans?\b|minivan|panel van|light commercial|\bute\b|utility coup", main):
        return "vans"
    if has(r"\b(trucks?|lorry|lorries)\b", main) and not has(r"sport utility|\bsuv\b|\bcar\b", main):
        return "trucks"

    if box and box.startswith(("infobox automobile", "infobox electric")):
        return "cars"
    if len(hint) >= 1:
        # category-only evidence: description must itself name the kind of machine
        if has(r"\b(car|automobile|suv)\b", d):
            return "cars"
        if VEHICLE_WORD.search(d):
            order = ["material-handling", "mining", "agriculture", "construction", "special", "military",
                     "buses", "trucks", "vans", "motorcycles"]
            return next((c for c in order if c in hint), None)
    return None


def subtype(cat, p, desc):
    for k in ("class", "body_style", "body", "aircraft_type", "function", "stocktype", "power_type", "type"):
        v = clean(p[k]) if p.get(k) else None
        if v:
            v = re.split(r";|,| / ", v)[0]
            v = re.sub(r"\s*\([^)]*\)?", "", v).strip(" .:-")
            v = re.sub(r"^\d[- ]door ", "", v)
            if 2 < len(v) <= 45:
                return v[0].upper() + v[1:]
    return None


def extract(title, text, desc, hints):
    primary, gens = lead_boxes(text)
    box, p, _ = primary if primary else (None, {}, None)
    if not primary and re.search(r"\{\{\s*infobox", text, re.I):
        return None  # it has an infobox, just not a vehicle one (aircraft, company, ...)
    cat = classify(title, box, p, desc, hints)
    if not cat:
        return None
    specs = specs_from(p)
    if cat in AIR_CATS:
        have = {s["label"] for s in specs}
        specs += [s for s in aircraft_specs(text) if s["label"] not in have]

    # Model-line pages keep technical data in per-generation infoboxes: take the latest one, labelled.
    if gens and sum(s["label"] in TECH for s in specs) < 4:
        def start(g):
            head, gp = g
            ys = years(" ".join(filter(None, [gp.get("production"), gp.get("model_years"), head])))
            return min(ys) if ys else 0
        head, gp = max(gens, key=start)
        label = clean(gp.get("name") or "") or (clean(head) if head else None)
        if label:
            have = {s["label"] for s in specs}
            for s in specs_from(gp):
                if s["label"] in TECH or (s["label"] not in have and s["label"] in ("Body style", "Class", "Layout")):
                    if s["label"] not in have:
                        specs.append({"group": f"{s['group']} ({label[:60]})", "label": s["label"], "value": s["value"]})

    get = {s["label"]: s["value"] for s in specs}
    y, e = year_span(get.get("Production"), get.get("Model years"))
    if y is None and cat in AIR_CATS + ("missiles", "rail", "space"):
        for label in ("First flight", "Built", "Introduced"):
            ys = years(get.get(label, ""))
            if ys:
                y = min(ys)
                break
    if y is None and cat == "military":
        v = clean(p.get("production_date", "")) or clean(p.get("service", "")) or clean(p.get("designed", ""))
        ys = years(v or "")
        y = min(ys) if ys else None
    if y is None and gens:
        ys = [n for _, gp in gens for n in years(clean(gp.get("production") or gp.get("model_years") or "") or "")]
        y = min(ys) if ys else None

    image = None
    for k in ("image", "photo"):
        raw = re.sub(r"<!--.*?-->", "", p.get(k, ""), flags=re.S).strip()
        m = re.search(r"(?:File:|Image:)?\s*([^\[\]|{}<>=\n]+\.(?:jpe?g|png|webp|tiff?))", raw, re.I)
        if m:
            image = m.group(1).strip()
            break
    kind = "Machine type" if any(h.startswith("type:") for h in hints) else subtype(cat, p, desc)
    return {"cat": cat, "specs": specs, "y": y, "e": e, "type": kind, "image": image,
            "manufacturer_raw": p.get("manufacturer") or p.get("builder") or "",
            "origin": clean(p.get("national_origin") or p.get("country-origin") or ""), "box": box}

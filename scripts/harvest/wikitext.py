"""Turn infobox / lead wikitext into readable plain text."""
import html
import re

SEP = "\x1f"  # list-item separator, rendered as "; "


def strip_noise(s):
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    s = re.sub(r"<ref[^>/]*/>", "", s, flags=re.I)
    s = re.sub(r"<ref[^>]*>.*?</ref>", "", s, flags=re.S | re.I)
    s = re.sub(r"<gallery.*?</gallery>", "", s, flags=re.S | re.I)
    return s


def templates(text):
    """Yield (start, end) of top-level {{...}} spans."""
    depth, start = 0, 0
    for m in re.finditer(r"\{\{|\}\}", text):
        if m.group() == "{{":
            if depth == 0:
                start = m.start()
            depth += 1
        elif depth:
            depth -= 1
            if depth == 0:
                yield start, m.end()


def split_args(body):
    """Split template body on pipes that are not nested inside {{ }} or [[ ]]."""
    out, depth, last = [], 0, 0
    for m in re.finditer(r"\{\{|\}\}|\[\[|\]\]|\|", body):
        t = m.group()
        if t in ("{{", "[["):
            depth += 1
        elif t in ("}}", "]]"):
            depth -= 1
        elif depth <= 0:
            out.append(body[last:m.start()])
            last = m.end()
    out.append(body[last:])
    return out


def parse_template(src):
    """'{{Name|a|k=v}}' -> (name, [positional], {named})."""
    parts = split_args(src[2:-2])
    name = re.sub(r"[\s_]+", " ", strip_noise(parts[0])).strip().lower()
    pos, named = [], {}
    for p in parts[1:]:
        m = re.match(r"^\s*([A-Za-z0-9_ \-]{1,40})\s*=(.*)$", p, flags=re.S)
        if m:
            named[m.group(1).strip().lower()] = m.group(2).strip()
        else:
            pos.append(p.strip())
    return name, pos, named


UNITS = {
    "cuin": "cu in", "cid": "cu in", "in3": "cu in", "cc": "cc", "cm3": "cc", "l": "L", "nm": "N·m",
    "n.m": "N·m", "lbft": "lb·ft", "lb.ft": "lb·ft", "lbf.ft": "lbf·ft", "lbfft": "lbf·ft",
    "kgm": "kg·m", "kg.m": "kg·m", "mpgus": "mpg (US)", "mpgimp": "mpg (imp)",
    "l/100km": "L/100 km", "l/100 km": "L/100 km", "uston": "short tons", "ston": "short tons",
    "lton": "long tons", "t": "t", "usgal": "US gal", "impgal": "imp gal", "sqft": "sq ft",
    "m2": "m²", "ft2": "sq ft", "m3": "m³", "cuyd": "cu yd", "yd3": "cu yd", "cuft": "cu ft",
    "ft3": "cu ft", "kph": "km/h", "km/h": "km/h",
}
RANGE = {"-": "–", "–": "–", "&ndash;": "–", "to": " to ", "and": " and ", "x": " × ",
         "by": " × ", "xx": " × ", "or": " or ", "+/-": " ± ", "to(-)": "–", "and(-)": " and "}
CURRENCY = {"us$": "US$", "usd": "US$", "inr": "₹", "indian rupee": "₹", "inrconvert": "₹",
            "gbp": "£", "pound sterling": "£", "eur": "€", "euro": "€", "jpy": "¥", "cny": "CN¥",
            "aud": "A$", "cad": "C$"}
FLAGS = {"usa": "United States", "us": "United States", "uk": "United Kingdom",
         "gbr": "United Kingdom", "ger": "Germany", "deu": "Germany", "fra": "France",
         "ita": "Italy", "jpn": "Japan", "chn": "China", "ind": "India", "rus": "Russia",
         "urs": "Soviet Union", "ussr": "Soviet Union", "swe": "Sweden", "kor": "South Korea"}


def num(x):
    return re.sub(r"^\+", "", x.replace("&minus;", "-")).strip()


def is_num(x):
    return bool(re.match(r"^[\-−+]?[\d,.\s]*\d[\d,.]*(?:/\d+)?$", x.strip()))


def convert(pos):
    if len(pos) < 2:
        return " ".join(pos)
    out, i = num(pos[0]), 1
    while i + 1 < len(pos) and pos[i].lower() in RANGE:
        out += RANGE[pos[i].lower()] + num(pos[i + 1])
        i += 2
    if i >= len(pos):
        return out
    unit = pos[i]
    out += " " + UNITS.get(unit.lower(), unit)
    # compound input such as 5|ft|6|in
    if unit in ("ft", "st", "lb") and i + 2 < len(pos) and is_num(pos[i + 1]) and pos[i + 2] in ("in", "lb", "oz"):
        out += f" {num(pos[i + 1])} {pos[i + 2]}"
    return out


def render(src):
    name, pos, named = parse_template(src)
    a = [clean_inner(p) for p in pos]
    items = lambda: SEP.join(x for x in a if x)
    if name in ("convert", "cvt", "cvt2", "convert/2"):
        return convert(a)
    if name in ("ubl", "ubil", "unbulleted list", "plainlist", "plain list", "flatlist", "flat list",
                "hlist", "bulleted list", "blist", "ublist", "unbulleted", "collapsible list",
                "startflatlist", "indented plainlist", "tree list"):
        return SEP + items() + SEP
    if name in ("nowrap", "nobr", "small", "smaller", "big", "larger", "noitalic", "nobold", "nobreak",
                "resize", "nowraplinks", "sic", "not a typo", "proper name", "no wrap", "avoid wrap"):
        return a[-1] if a else ""
    if name in ("lang", "transl", "transliteration", "native name"):
        return a[1] if len(a) > 1 else ""
    if name.startswith("lang-"):
        return a[0] if a else ""
    if name in ("abbr", "tooltip", "abbrv"):
        return a[0] if a else ""
    if name in ("val",):
        u = named.get("u") or named.get("ul") or ""
        return (a[0] if a else "") + (" " + u if u else "")
    if name in ("frac", "fraction", "sfrac"):
        if len(a) == 3:
            return f"{a[0]} {a[1]}/{a[2]}"
        return "/".join(a) if len(a) == 2 else "1/" + "".join(a)
    if name.replace(" ", "").replace("-", "") in ("startdate", "startdateandage", "enddate", "enddateandage"):
        return "-".join(x.zfill(2) for x in a[:3] if x)
    if name in ("circa", "c.", "c"):
        return "c. " + "–".join(a)
    if name in CURRENCY:
        return CURRENCY[name] + (a[0] if a else "")
    if name in ("flag", "flagcountry", "flagu", "flag country", "flagdeco"):
        if name == "flagdeco" or not a:
            return ""
        return FLAGS.get(a[0].lower(), a[0])
    if name == "flagicon":
        return ""
    if name in ("ndash", "snd", "spnd", "spaced ndash", "dash", "en dash"):
        return " – "
    if name in ("nbsp", "spaces", "nbs", "thinsp", "space"):
        return " "
    if name in ("br", "break", "crlf"):
        return SEP
    if name in ("x", "times"):
        return "×"
    if name in ("!",):
        return "|"
    if name in ("as of",):
        return "as of " + " ".join(a[:2])
    if name in ("url", "official website"):
        return ""
    if name in ("yes",):
        return "Yes"
    if name in ("no",):
        return "No"
    return ""


def expand(s, depth=0):
    if "{{" not in s or depth > 8:
        return s
    out, last = [], 0
    for a, b in templates(s):
        out.append(s[last:a])
        out.append(render(s[a:b]))
        last = b
    out.append(s[last:])
    return "".join(out)


def clean_inner(s):
    return expand(s).strip()


def links(s):
    s = re.sub(r"\[\[(?:File|Image)\s*:(?:[^\[\]]|\[\[[^\]]*\]\])*\]\]", "", s, flags=re.I)
    s = re.sub(r"\[\[(?:[^\[\]|]*\|)?([^\[\]|]*)\]\]", r"\1", s)
    s = re.sub(r"\[(?:https?:)?//[^\s\]]+\s*([^\]]*)\]", r"\1", s)
    return s


def clean(value):
    """Clean one infobox value to readable text, or None if nothing is left."""
    s = strip_noise(value)
    s = links(expand(links(s)))
    s = re.sub(r"<br\s*/?\s*>", SEP, s, flags=re.I)
    s = re.sub(r"</?(?:li|p|div)[^>]*>", SEP, s, flags=re.I)
    s = re.sub(r"<sup>\s*([23])\s*</sup>", lambda m: "²³"[int(m.group(1)) - 2], s)
    s = re.sub(r"<[^>]+>", "", s)
    s = html.unescape(s).replace("\xa0", " ")
    s = re.sub(r"'{2,}", "", s)
    s = re.sub(r"(?m)^\s*[*#:;]+", SEP, s)
    s = s.replace("\n*", SEP).replace("\n", " ")
    s = re.sub(r"\{\||\|\}|\{\{|\}\}", "", s)
    parts = []
    for p in s.split(SEP):
        p = re.sub(r"\(\s*[,;]?\s*\)", "", p)
        p = re.sub(r"\s+", " ", p).strip(" ,;|*")
        if p and re.search(r"[A-Za-z0-9]", p):
            parts.append(p)
    if not parts:
        return None
    out = parts[0]
    for p in parts[1:]:
        out += (" " if out.endswith(":") else "; ") + p
    if len(out) > 400:
        out = out[:400].rsplit(";", 1)[0] if ";" in out[:400] else out[:400].rsplit(" ", 1)[0] + "…"
    return out


def summary(text, limit=600):
    """First sentences of the lead, from wikitext."""
    lead = re.split(r"(?m)^==", text, maxsplit=1)[0]
    lead = strip_noise(lead)
    # drop block templates (infobox, hatnotes) but keep inline ones such as convert
    lead = expand(lead).replace(SEP, " ")
    lead = re.sub(r"\{\|.*?\|\}", "", lead, flags=re.S)
    for _ in range(2):
        lead = links(lead)
    lead = re.sub(r"<[^>]+>", "", lead)
    lead = html.unescape(lead).replace("\xa0", " ")
    lead = re.sub(r"'{2,}", "", lead)
    lead = re.sub(r"__[A-Z]+__", "", lead)
    paras = []
    for p in lead.split("\n"):
        p = p.strip()
        if not p or p[0] in "*#:;|{}!=[" or len(p) < 40:
            continue
        paras.append(p)
        if sum(map(len, paras)) >= limit:
            break
    s = " ".join(paras)
    s = re.sub(r"\(\s*(?:[,;:]\s*)+", "(", s)
    s = re.sub(r"\s*\(\s*\)", "", s)
    s = re.sub(r"\s+([,.;:])", r"\1", s)
    s = re.sub(r"\s*\(\$ in [^()]*dollars\)", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    if len(s) > limit:
        cut = s[:limit]
        # a full stop after a single capital is an initial ("Joseph A."), not a sentence end
        end = max((m.start() for m in re.finditer(r'(?<!\b[A-Z])\."? ', cut)), default=-1)
        s = cut[:end + 1] if end > 150 else cut.rsplit(" ", 1)[0] + "…"
    return s or None


def infoboxes(text):
    """Yield (name, named_params, section_heading) for each infobox, including embedded modules."""
    heads = [(m.start(), m.group(1)) for m in re.finditer(r"(?m)^==+\s*(.*?)\s*==+\s*$", text)]
    for a, b in templates(text):
        src = text[a:b]
        if not re.match(r"\{\{\s*infobox", src, flags=re.I):
            continue
        name, _, named = parse_template(src)
        head = None
        for pos, h in heads:
            if pos < a:
                head = h
            else:
                break
        yield name, named, head
        for v in list(named.values()):
            for x, y in templates(v):
                if re.match(r"\{\{\s*infobox", v[x:y], flags=re.I):
                    n2, _, named2 = parse_template(v[x:y])
                    yield n2, named2, head

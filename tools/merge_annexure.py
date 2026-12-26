"""
Add an Aurum price list in the "MATERIAL CODE | DESCRIPTION | MRP" layout (Jan 2027 onwards) to data/products.json.

    python tools/merge_annexure.py <new aurum.pdf> "Jan 2027" [older price lists for the "till stock lasts" stars ...]

Products are only added or updated, never removed: a code that the new list leaves out keeps its row, price and
price-list name. extract.py builds the database from the 2026 PDFs; run this one after it.
"""
import collections, csv, json, os, re, sys
import pymupdf

ROOT = os.environ.get("KQ_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "images", "products")

FINISH = {
    "CP": "Chrome", "RG": "Rose Gold", "CG": "Champagne Gold", "GM": "Gunmetal", "CRG": "Chrome & Rose Gold",
    "MBRG": "Matte Black & Rose Gold", "MBCG": "Matte Black & Champagne Gold", "CGL": "Chrome & Gold",
    "MRG": "Matte Rose Gold", "MCG": "Matte Champagne Gold", "MGL": "Matte Gold", "GBK": "Glossy Black",
    "MBK": "Matte Black", "BLK": "Black", "GREY": "Grey", "MW": "White",
}
# nearest finish to show when a colour has no photo of its own
LOOKS = {
    "MRG": "MRG RG MBRG CRG", "MCG": "MCG CG MGL CGL", "MGL": "MGL CG MCG CGL", "GBK": "GBK MBK BLK MB GM MBRG MBCG", "MBK": "MBK GBK BLK MB GM MBRG MBCG",
    "BLK": "BLK MB MBK GBK GM", "MBCG": "MBCG MBRG CG", "MBRG": "MBRG MBK RG", "GM": "GM MBK", "RG": "RG MRG CRG", "CG": "CG MCG MGL CGL",
}
SECTION = {  # table section -> (category, sub_category) for products the database has not seen before
    "SINK MIXER": ("Faucet", "Sink Mixer"), "SHOWER": ("Shower", "Overhead Rain Shower"), "TOILET": ("Toilet", "Wall-Hung"),
    "HAND SHOWER & BODY SHOWER": ("Shower", "Hand Shower"), "ACTUATION PLATE": ("Toilet", "Actuation Plate"), "BASIN": ("Basin", "Counter Top"),
}
# same product, new spelling of the code
RENAMED = {"KAJ0527": "KAJ0527-MG", "KAJ0527-DGR": "KAJ0527-MGR", "KA580024": "KA580024-MW"}
# the table cuts this description short
NAMES = {"KA740006": "3 Function Pull Out Sink Mixer (SUS 304 Body & Handle, ABS Shower Head)"}
BODY = {"023": "022", "037": "035", "036": "034"}      # concealed trims -> the body behind them
COLOUR = re.compile(r"\b(matte|glossy|grey|green|white|black|coffee|brown|khaki|blue|gold)\b", re.I)
SUFFIX = re.compile(r"-(?!ND$)([A-Z]+)$")
CODE = r"[A-Z]{2,}[A-Z0-9]*\d[A-Z0-9\-]*"
KCODE = re.compile(r"\bK[A-Z]+\d[A-Z0-9\-]*", re.I)       # a product code inside a name or description

base = lambda c: SUFFIX.sub("", c)
fin = lambda c: (SUFFIX.search(c) or [None, ""])[1]


def fix_name(s):
    """'(Compatable With Kaj0528-Mw)' -> '(Compatible With KAJ0528-MW)'"""
    s = re.sub(r"\bK[a-z]{1,7}[A-Za-z]*\d[\w\-]*", lambda m: m[0].upper(), s.replace("Compatable", "Compatible").replace("Funtion", "Function").replace("Themostatic", "Thermostatic"))
    s = re.sub(r"\b(Ss|Led|Abs|Sl|Pvc|Uf|Csc)\b", lambda m: m[0].upper(), s)
    return re.sub(r"\s+", " ", re.sub(r"(\d) (Mm|M)\b", lambda m: f"{m[1]} {m[2].lower()}", s)).strip()


def new_name(code, series, desc):
    if series == "ACTUATION PLATE":          # "Haven - compatible with kaj0555 & kaj0558"
        model, fits = re.split(r"\s*-\s*", desc, maxsplit=1)
        return fix_name(f"{model} Actuation Plate ({fits.title()})")
    if re.match(r"KAJ|KGP|KSP", code):       # "Astra - matte white basin": model name, then what it is
        desc = re.sub(r"\s*-\s+|\s+-\s*", " ", desc, count=1)
    return fix_name(desc.title())


def read_table(doc):
    rows, series = [], ""
    for pg in doc:
        ws = pg.get_text("words")
        if not any(w[4] == "MATERIAL" for w in ws):
            continue
        vis = []
        for x, y, t in sorted(((w[0], (w[1] + w[3]) / 2, w[4]) for w in ws), key=lambda w: w[1]):
            if vis and abs(vis[-1][0] - y) < 4:
                vis[-1][1].append((x, t))
            else:
                vis.append((y, [(x, t)]))
        for y, line in vis:
            line.sort()
            left = [t for x, t in line if x < 150]
            code = next((t for t in left if re.fullmatch(CODE + r"\*?", t)), "")
            price = "".join(t for x, t in line if x >= 440)
            full = " ".join(t for _, t in line)
            if code and re.fullmatch(r"[\d,]+", price):
                rows.append(dict(page=pg.number + 1, series=series, code=code.rstrip("*"), star=code.endswith("*"),
                                 desc=" ".join(t for x, t in line if 150 <= x < 440), mrp=int(price.replace(",", ""))))
            elif not price and y > 100 and full == full.upper() and not re.search(r"\d", full) and "ANNEXURE" not in full:
                series = full
    return rows


def read_catalogue(doc, codes_known):
    """products on the photo pages: {code: (page, photo box, text, star)}"""
    out = {}
    pat = re.compile(rf"^({CODE})(\*)?(?:\s*-\s*[A-Z][A-Z ]+?(\*)?)?$")
    for pg in doc:
        if any(w[4] == "MATERIAL" for w in pg.get_text("words")):
            continue
        L = [(l["bbox"][0], l["bbox"][1], re.sub(r"\s+", " ", "".join(s["text"] for s in l["spans"])).strip(), l["spans"][0]["size"])
             for b in pg.get_text("dict", flags=pymupdf.TEXTFLAGS_DICT & ~pymupdf.TEXT_PRESERVE_IMAGES)["blocks"] for l in b.get("lines", [])]
        heads = [(x, y, pat.match(t)) for x, y, t, s in L if s >= 7 and pat.match(t) and pg.rect.contains(pymupdf.Point(x + 1, y + 1))]
        pics = pg.get_image_info()
        for x, y, m in heads:
            if base(m[1]) not in codes_known:
                continue
            up = [yy for xx, yy, _ in heads if yy < y - 5 and abs(xx - x) < 40]
            top = max(up) + 100 if up else 55
            right = min([xx for xx, yy, _ in heads if xx > x + 40] + [x + 290]) - 35
            box = None
            for i in pics:
                r = pymupdf.Rect(i["bbox"]) & pg.rect
                if r.is_empty or r.width * r.height > 0.25 * pg.rect.width * pg.rect.height or (r.width < 40 and abs(r.width - r.height) < 6):   # colour dots, QR
                    continue
                if x - 40 < (r.x0 + r.x1) / 2 < right and top - 30 < (r.y0 + r.y1) / 2 < y and r.y1 < y + 6:
                    box = r if box is None else box | r
            text = " ".join(t for xx, yy, t, s in sorted(L, key=lambda l: l[1]) if abs(xx - x) < 4 and y + 5 < yy < y + 95 and not re.fullmatch(r"[A-Z ]+", t))
            dark = [(i["width"], i["height"]) for i in pics if (pymupdf.Rect(i["bbox"]) & pg.rect).get_area() > 0.6 * pg.rect.get_area()]
            out[m[1]] = (pg.number, box, text, bool(m[2] or m[3]), dark)
    return out


def with_body(name, c, T, cat):
    """'Diverter Trims' -> 'Diverter Trims (Compatible With KB2311035-MRG)': as printed for this code, else the same-finish body of its series"""
    m = re.fullmatch(r"(KB\d+)(023|036|037)-([A-Z]+)", c)
    if not m or "Compatible" in name:
        return name
    printed = re.search(rf"compatible with ({CODE})", cat[c][2], re.I) if c in cat else None
    body = printed[1] if printed and printed[1] in T else f"{m[1]}{BODY[m[2]]}-{m[3]}"
    if m[1] == "KB2911" and not printed and f"KB911{BODY[m[2]]}-{m[3]}" in T:
        return name              # two bodies in this finish and the list does not say which one fits
    return f"{name} (Compatible With {body})" if body in T else name


def size_of(cat, b):
    """showers with the same description differ in size: 'Size: 120 mm' from the photo page"""
    text = next((v[2] for k, v in cat.items() if base(k) == b), "")
    m = re.search(r"Size\s*:?\s*([\dxX]+\s*mm)", text)
    return f"Size: {m[1]}" if m else ""


def save_photo(doc, code, page, box, dark):
    pg = doc[page]
    if dark:                    # product cut-out on a full-page picture: drop that picture, keep white
        tmp = pymupdf.open()
        tmp.insert_pdf(doc, from_page=page, to_page=page)
        pg = tmp[0]
        for x in dark:
            pg.delete_image(next(i[0] for i in pg.get_images(full=True) if (i[2], i[3]) == x))
    clip = pymupdf.Rect(box.x0 - 2, box.y0 - 2, box.x1 + 2, box.y1 + 2)
    dpi = max(110, min(300, int(800 / (max(clip.width, clip.height) / 72))))
    name = re.sub(r"[^A-Za-z0-9\-]", "_", code) + ".jpg"
    pg.get_pixmap(dpi=dpi, clip=clip).save(os.path.join(IMG, name), jpg_quality=86)
    return f"images/products/{name}"


def starred(path):
    """codes printed with '*' = "Products sold till stock lasts" (the star can be a word of its own).
    A code that the same page also prints without the star (KS107) stays out: the note could land on the wrong one."""
    out = set()
    for pg in pymupdf.open(path):
        ws = pg.get_text("words")
        codes = [w for w in ws if re.fullmatch(CODE + r"\*?", w[4])]
        hit = []
        for w in ws:
            if w[4].endswith("*"):
                reach = 300 if w[4].endswith(")*") else 14          # "KA999992 (AUTO OPEN/CLOSE SEAT COVER)*"
                near = [c for c in codes if abs((c[1] + c[3]) / 2 - (w[1] + w[3]) / 2) < 5 and -2 < w[2] - c[2] < reach]
                if near:
                    hit.append(min(near, key=lambda c: w[2] - c[2])[4].rstrip("*"))
        out |= {c for c in hit if hit.count(c) == sum(w[4].rstrip("*") == c for w in codes)}
    return out


def main():
    pdf, label, older = sys.argv[1], sys.argv[2], sys.argv[3:]
    P = json.load(open(os.path.join(ROOT, "data", "products.json"), encoding="utf-8"))
    before = json.loads(json.dumps(P))
    doc = pymupdf.open(pdf)
    T = {r["code"]: r for r in read_table(doc)}
    CAT = read_catalogue(doc, {base(c) for c in T})
    A = {p["code"]: p for p in P if p["collection"] == "AURUM"}
    kin = collections.defaultdict(list)
    for p in A.values():
        kin[base(p["code"])].append(p)
    old_base = {b: list(v) for b, v in kin.items()}
    for p in P:
        p.setdefault("note", "")
        if p["collection"] == "AURUM":
            r = T.get(p["code"])
            p["name"] = new_name(p["code"], r["series"], r["desc"]) if r and r["series"] == "ACTUATION PLATE" else fix_name(p["name"])
            words = [set(re.findall(r"[a-z]+", x.lower())) - {"with", "flange"} for x in (p["name"], r["desc"])] if r else []
            if words and not words[0] & words[1]:            # KB3511005-MBCG was printed as "Angular valve"
                p["name"] = new_name(p["code"], r["series"], r["desc"])
            told, named = {c.upper() for c in KCODE.findall(r["desc"])} if r else set(), KCODE.findall(p["name"])
            if len(told) == 1 and set(named) != told:       # pop-up / shower arm code as the new list prints it
                c = told.pop()
                if named:
                    p["name"] = p["name"].replace(named[0], c)
                elif "pop-up" in r["desc"].lower():
                    p["name"] += f" (Compatible Pop-Up {c})"
            if p["finish"] and re.match(r"KAJ|KGP|KSP", p["code"]) and COLOUR.search(p["name"]) and p["finish"].lower() not in p["name"].lower():
                p["finish"] = ""     # the name already says the colour ("MG" is light grey on basins, dark grey on pop-ups)
            if not p["finish"] and not re.match(r"KAJ|KGP|KSP", p["code"]):
                p["finish"] = FINISH.get(fin(p["code"]), "")

    def price(p, r):
        p.update(mrp=r["mrp"], price_list=label, source=f"Aurum Price List {label} p.{r['page']}", page=r["page"], flag="")

    def note(p, text):
        if text not in p["note"]:
            p["note"] = " · ".join(x for x in (p["note"], text) if x)

    ids = {p["id"] for p in P}
    added = []
    for c, r in T.items():
        if c in A:
            price(A[c], r)
            continue
        b, f = base(c), fin(c)
        sib = next((p for p in old_base.get(b, []) if not COLOUR.search(p["name"]) and not re.search(rf"{CODE}-[A-Z]+", p["name"])), None)
        like = (old_base.get(b) or [None])[0]
        finish = "" if COLOUR.search(r["desc"]) and re.match(r"KAJ|KGP|KSP", c) else FINISH.get(f, "")
        if not f and (f"{b}-CP" in A or f"{b}-GM" in T) and r["series"] in ("SHOWER", "HAND SHOWER & BODY SHOWER", "HEALTH FAUCET", "SINK MIXER") and b != "KA740006":
            finish = "Chrome"            # the plain code is the chrome one (was KA600001-7-CP)
        if not f and "chrome body" in CAT.get(c, (0, None, ""))[2].lower():
            finish = "Chrome"
        cat, sub = (like["category"], like["sub_category"]) if like else SECTION[r["series"]]
        if cat == "Accessories":
            sub = finish                 # accessories are filed by finish
        p = dict(id=re.sub(r"[^A-Za-z0-9\-]", "_", c), collection="AURUM", category=cat, sub_category=sub, series=sub, code=c, alt_codes=[],
                 name=with_body(NAMES.get(b) or (sib["name"] if sib else new_name(c, r["series"], r["desc"])), c, T, CAT), variant="", details=sib["details"] if sib else "" if like else size_of(CAT, b), finish=finish, colour="",
                 mrp=0, unit="Piece", price_list="", source="", page=0, image="", flag="", kind="", note="")
        price(p, r)
        assert p["id"] not in ids, p["id"]
        ids.add(p["id"])
        P.append(p); A[c] = p; kin[b].append(p); added.append(p)
    for p in added:                      # photos: own catalogue photo first, then the nearest finish of the same product
        c, b = p["code"], base(p["code"])
        if c in CAT and CAT[c][1]:
            p["image"] = save_photo(doc, c, CAT[c][0], CAT[c][1], CAT[c][4])
    was = {n: o for o, n in RENAMED.items()}
    for p in added:
        if not p["image"] and p["code"] in was:      # only the code changed: same photo
            p["image"] = A[was[p["code"]]]["image"]
        if p["image"]:
            continue
        c, b = p["code"], base(p["code"])
        order = LOOKS.get(fin(c), fin(c)).split() + ["", "CP"]
        opts = [q for q in kin[b] if q["image"] and (q not in added or q["code"] in CAT)]
        opts.sort(key=lambda q: order.index(fin(q["code"])) if fin(q["code"]) in order else 99)
        if not opts:                     # printed under another spelling of the code (KAJ0512-GW)
            hit = next((k for k in CAT if base(k) == b and CAT[k][1]), None)
            if hit:
                p["image"] = save_photo(doc, c, CAT[hit][0], CAT[hit][1], CAT[hit][4])
            continue
        p["image"] = opts[0]["image"]
        shown = opts[0]["finish"] or FINISH.get(fin(opts[0]["code"]), "")
        if p["sub_category"] == "Concealed Body" or shown and shown in (p["finish"], *re.findall("Glossy White|Matte Black", p["name"])):
            continue                     # concealed bodies share one photo; the others show the right colour
        note(p, f"Photo: {shown}" if shown else "Photo: another colour")
    # old spelling of a code that the new list still sells: same price, points to the new code
    renamed = {}
    for c, p in A.items():
        if c in T:
            continue
        b, f = base(c), fin(c)
        to = RENAMED.get(c) or next((n for n in ({"MB": [f"{b}-MBK", f"{b}-BLK", b], "CP": [b], "GW": [b]}.get(f, [])) if n in T), None)
        if to:
            renamed[c] = (p["mrp"], T[to]["mrp"], to)
            price(p, T[to])
            note(p, f"New code {to}")
    for c, p in A.items():
        if c not in T and c not in renamed:
            note(p, f"Not in {label} list")
    for c, r in T.items():
        if r["star"]:
            note(A[c], "Series-wise code")
    till = {base(c) for c, v in CAT.items() if v[3] and "sold till stock" in doc[v[0]].get_text()}
    for p in P:
        if p["collection"] == "AURUM" and p["price_list"] == label and base(p["code"]) in till:
            note(p, "Till stock lasts")
    stars = set().union(*[starred(x) for x in older]) if older else set()
    for p in P:
        if p["code"] in stars and p["price_list"] != label:
            note(p, "Till stock lasts")

    # ---- nothing may get lost
    new = {p["id"]: p for p in P}
    assert len(new) == len(P)
    for o in before:
        n = new[o["id"]]
        assert n["code"] == o["code"] and n["image"] == o["image"]
        if o["collection"] != "AURUM":
            assert {k: v for k, v in n.items() if k != "note"} == {k: v for k, v in o.items() if k != "note"}
        elif o["code"] not in T and o["code"] not in renamed:
            assert n["mrp"] == o["mrp"] and n["price_list"] == o["price_list"]
    assert all(A[c]["mrp"] == r["mrp"] for c, r in T.items())
    assert all({x.upper() for x in KCODE.findall(r["desc"])} <= set(KCODE.findall(A[c]["name"])) for c, r in T.items())

    json.dump(P, open(os.path.join(ROOT, "data", "products.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(ROOT, "data", "products.csv"), "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(P[0]))
        w.writeheader()
        for p in P:
            w.writerow({**p, "alt_codes": " / ".join(p["alt_codes"])})
    print(f"rows {len(before)} -> {len(P)} | table {len(T)} | added {len(added)} | renamed codes {len(renamed)} | "
          f"left as they were {sum(c not in T and c not in renamed for c in A)}")
    print("without a photo:", [p["code"] for p in added if not p["image"]])


if __name__ == "__main__":
    main()

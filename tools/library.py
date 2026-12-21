"""Compile the offline extension decks from the snapshots in sources/."""
from pathlib import Path
import json
import re
import tarfile
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1] / "data"
src = root / "sources"


def resource(package, file):
    with tarfile.open(src / package) as archive:
        (src / "LGPL-LR.txt").write_bytes(archive.extractfile("package/dist/LICENSE").read())
        return json.load(archive.extractfile("package/dist/" + file))


def conjugations():
    data = resource("verbs.tgz", "conjugations.json")
    etre = set(("aller venir revenir devenir parvenir intervenir partir sortir repartir mourir naître "
                "apparaître descendre arriver rester tomber entrer rentrer monter retourner").split())
    result = {}
    for line in (root / "patterns.txt").read_text(encoding="utf8").splitlines():
        family, pairs = line.split("|")
        for pair in pairs.split(";"):
            name, meaning = pair.split("=")
            assert name not in result, name
            base = re.sub("^(se |s’)", "", name)
            row = data[base]
            if name == "pouvoir":
                row["P"][0] = "peux"
            persons = [2] if name in ("falloir", "pleuvoir") else list(range(6))
            assert all(row[t][p] and row[t][p] != "NA" for t in "PIFC" for p in persons)
            result[name] = dict(family=family, meaning=meaning.split("/")[0], glosses=meaning.split("/"),
                                pp="résolu" if name == "résoudre" else row["K"][0],
                                aux="être" if name in etre or name != base else "avoir",
                                persons=persons, base=base, present=row["P"], imperfect=row["I"],
                                future=row["F"], conditional=row["C"])
    return result


def vocabulary(cards, verbs):
    gender = resource("gender.tgz", "words.json")
    doc = ET.parse(src / "freedict.tei")
    for node in doc.iter():
        node.tag = node.tag.split("}")[-1]
    ranks = {line.split()[0]: i for i, line in enumerate((src / "freq.txt").read_text(encoding="utf8").splitlines())}
    existing = {re.sub(r"^(le |la |les |l’|un |une |du |de l’)", "", c["fr"].lower()) for c in cards.values()}
    groups = {"Nouns": {}, "Adjectives": {}, "Adverbs": {}, "Verbs": {}}
    for name, v in verbs.items():
        if name not in existing:
            groups["Verbs"][name] = (["to " + x for x in v["glosses"]], "")
    skip = set("cul con putain foutre merde chier salope putain bordel connard pute sexe bite baiser chatte couille merdique foutu enculé salaud connasse pétasse porno salopard enfoiré conne idiot saleté bâtard".split())
    skip.update("précédement journalier autour auprès amène contre concernant combien près loin mieux bien".split())
    overrides = dict(line.split("=") for line in (root / "meanings.txt").read_text(encoding="utf8").splitlines())
    for label in "cœur:m:heart;œil:m:eye;œuf:m:egg;œuvre:f:work of art;vœu:m:wish;bœuf:m:beef;nœud:m:knot".split(";"):
        word, g, en = label.split(":")
        groups["Nouns"][word] = ([en], g)
        ranks[word] = 50
    for word in "loin mieux bien combien près".split():
        groups["Adverbs"][word] = overrides.get(word, {"combien":"how much/how many","près":"near"}.get(word)).split("/"), ""
    used = existing | set(verbs) | skip
    for e in doc.iter("entry"):
        w = e.findtext("form/orth") or ""
        if w in used or w not in ranks or len(w)<3 or not w.isalpha():
            continue
        pos = e.findtext("gramGrp/pos")
        kind = {"n":"Nouns", "adj":"Adjectives", "adv":"Adverbs"}.get(pos)
        if not kind:
            continue
        g = ""
        if pos == "n":
            g = {"masc":"m","fem":"f"}.get(e.findtext("gramGrp/gen"))
            if not g or gender.get(w) != g.upper():
                continue
        translations = list(dict.fromkeys(q.text.strip() for q in e.findall("./sense/cit[@type='trans']/quote")
                                          if q.text and re.fullmatch("[A-Za-z][A-Za-z '’-]{0,30}",q.text)))
        if w in overrides:
            translations = overrides[w].split("/")
        if not translations or len(translations)>7 or re.search(r"\b(fuck|ass|shit|bitch|cunt|slut|whore|cock|dick|pussy|nigger|fag|rape|sex|penis|vagina)\b", " ".join(translations),re.I):
            continue
        used.add(w)
        groups[kind][w] = (translations, g)
    for group, entries in groups.items():
        limit = {"Nouns":2400,"Adjectives":650,"Adverbs":125,"Verbs":len(verbs)}[group]
        words = sorted(entries, key=lambda w:ranks.get(w,100000))[:limit]
        print(group,len(words))
        for w in words:
            en, g = entries[w]
            cards["lex-"+w] = dict(fr=w,en=en,gender=g,kind="word",module=17,group=group)
    assert sum(c["module"] == 17 and c["fr"].isalpha() for c in cards.values()) >= 3000
    assert len(verbs)>=200

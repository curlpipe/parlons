"""Preview earliest CEFR levels, or save them with --write. Standard library only."""

import argparse
from collections import Counter
import json
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parents[1] / "data" / "course"
LEVELS = ("A1", "A2", "B1", "B2", "C1", "C2")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def assign(data):
    courses = data["courses"]
    require(set(courses) == set(LEVELS), "Expected exactly A1 through C2")
    verbs = {row["verb"]: row for row in data["conjugations"]}
    require(len(verbs) == len(data["conjugations"]), "Duplicate verb lookup")
    tables = {}
    for name in ("vocabulary", "sentences"):
        cards = {}
        for card in data[name]:
            key = card["id"]
            require(type(key) is int and key >= 0 and key not in cards,
                    f"{name}: invalid or duplicate ID {key}")
            require("level" in card and card["french"] and card["english"],
                    f"{name} {key}: missing card data")
            if card["type"] == "verb":
                require(card["french"] in verbs, f"Missing verb lookup for {key}")
            cards[key] = card
        tables[name] = cards

    first = {name: {} for name in tables}
    for level in LEVELS:
        require(courses[level], f"{level}: no lessons")
        for lesson in courses[level]:
            label = lesson["name"]
            decks = lesson["vocabulary"]
            optional = lesson.get("optionalVocabulary", {})
            require(not decks.keys() & optional.keys(), f"{label}: repeated deck title")
            require(all(decks.values()) and all(optional.values()), f"{label}: empty deck")
            words = [key for deck in decks.values() for key in deck]
            extras = [key for deck in optional.values() for key in deck]
            for name, keys in (("vocabulary", words + extras), ("sentences", lesson["sentences"])):
                require(len(keys) == len(set(keys)), f"{label}: repeated {name} ID")
                for key in keys:
                    require(type(key) is int and key in tables[name],
                            f"{label}: unknown {name} ID {key}")
                    first[name].setdefault(key, level)
            for tense, assignments in lesson["conjugations"].items():
                for key, persons in assignments.items():
                    card = tables["vocabulary"][int(key)]
                    where = f"{label}: {key} {tense}"
                    require(int(key) in words and card["type"] == "verb", where)
                    forms = verbs[card["french"]]["present" if tense == "présent" else tense]
                    order = ("tu", "nous", "vous") if tense == "impératif" else (
                        "je", "tu", "il", "nous", "vous", "ils")
                    require(isinstance(persons, list) and len(set(persons)) == len(persons), where)
                    if isinstance(forms, str):
                        require(forms.strip() and not persons, where)
                        continue
                    require(persons, where)
                    for person in persons:
                        require(person in order, where)
                        form = forms[order.index(person)] if isinstance(forms, list) else forms[person]
                        require(isinstance(form, str) and form.strip(), where)

    changes = {}
    for name, cards in tables.items():
        missing = cards.keys() - first[name].keys()
        require(not missing, f"{name}: unlinked IDs {sorted(missing)[:10]}")
        counts = Counter(first[name].values())
        changes[name] = sum(card["level"] != first[name][key] for key, card in cards.items())
        print(name, {level: counts[level] for level in LEVELS}, "changes:", changes[name])
    for name, cards in tables.items():
        for key, card in cards.items():
            card["level"] = first[name][key]
    return changes


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="save validated level fields")
    args = parser.parse_args()
    files = {name: ROOT / (name + ".json") for name in
             ("courses", "conjugations", "vocabulary", "sentences")}
    original = {name: path.read_bytes() for name, path in files.items()}
    data = {name: json.loads(raw) for name, raw in original.items()}
    changes = assign(data)
    if not args.write:
        print("Preview only. No files changed.")
        return
    # Windows keeps a moved file's ACL. Stage beside the destination so the
    # replacement inherits the course folder's permissions, not a private ACL.
    staged = {}
    try:
        for name, count in changes.items():
            if not count:
                continue
            raw = original[name]
            text = json.dumps(data[name], ensure_ascii=False, indent=2)
            if raw.endswith(b"\n"):
                text += "\n"
            if b"\r\n" in raw:
                text = text.replace("\n", "\r\n")
            with tempfile.NamedTemporaryFile(dir=ROOT, prefix=name + ".",
                                             suffix=".tmp", delete=False) as tmp:
                staged[name] = Path(tmp.name)
                tmp.write(text.encode("utf-8"))
            require(json.loads(staged[name].read_bytes()) == data[name], name)
        for name, path in files.items():
            require(path.read_bytes() == original[name], f"{name} changed during validation")
        for name, path in staged.items():
            path.replace(files[name])
            print("Saved", files[name].name)
    finally:
        for path in staged.values():
            path.unlink(missing_ok=True)


if __name__ == "__main__":
    try:
        main()
    except (KeyError, IndexError, TypeError, ValueError, OSError) as error:
        raise SystemExit(f"Level assignment failed: {error}") from error

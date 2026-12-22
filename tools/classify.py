"""Keep stable source IDs for old backups while separating expressions from vocabulary."""
import re
from pathlib import Path

GREETINGS = {'0-bonjour','0-merci','0-salut','0-bonsoir','0-oui','0-non',
             '0-enchanté','0-pardon','lex-désolé'}


def classify(cards, verbs):
    atlas = Path(__file__).resolve().parents[1] / "data" / "countries.txt"
    countries = {line.split("=")[0] for line in atlas.read_text(encoding="utf-8").splitlines()}
    for key, item in cards.items():
        if item['kind'] != 'word':
            continue
        text = item['fr'].strip()
        article = re.match(r"^(le |la |les |l[’'])", text, re.I)
        if article and item.get('gender'):
            text = text[article.end():]
        item['fr'] = text
        # Lexical compounds (pomme de terre) and reflexive verbs remain searchable.
        lexical = item.get('gender') or text in verbs or text in countries or text == 'aujourd’hui'
        single = re.fullmatch(r"[^\W\d_]+(?:[-‐‑][^\W\d_]+)*", text)
        if key in GREETINGS or not (lexical or single):
            item['kind'] = 'phrase'

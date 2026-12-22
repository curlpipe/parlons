"""Build the static course. Optional --audio uses edge-tts for cached French MP3s."""
from pathlib import Path
import json, string, sys, asyncio

root = Path(__file__).resolve().parents[1] / "data"
small = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize".split()


def number(n):
    if n < 17:
        return small[n]
    if n < 20:
        return "dix-" + small[n - 10]
    if n == 1_000_000:
        return "un million"
    if n >= 1000:
        thousands, rest = divmod(n,1000)
        prefix = "" if thousands == 1 else number(thousands).removesuffix("s") if thousands % 100 == 0 or thousands % 100 == 80 else number(thousands)
        return (prefix + " mille").strip() + (" " + number(rest) if rest else "")
    if n >= 100:
        h, rest = divmod(n,100)
        return (number(h)+" " if h>1 else "") + "cent" + (" " + number(rest) if rest else "s" if h>1 else "")
    if n >= 80:
        return "quatre-vingt" + ("s" if n == 80 else "-" + number(n - 80))
    tens = min(n // 10, 6)
    rest = n - tens * 10
    prefix = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"][tens]
    return prefix + ((" et " if rest in (1, 11) else "-") + number(rest) if rest else "")


modules, cards, verbs = [], {}, {}
lines = (root / "course.txt").read_text(encoding="utf-8").splitlines()


def card(fr, en, gender="", kind="word"):
    key = f"{len(modules)}-{fr}"
    assert key not in cards
    cards[key] = dict(fr=fr, en=en.split("/"), gender=gender, kind=kind, module=len(modules))


for header, body in zip(lines[::2], lines[1::2], strict=True):
    icon, title, grammar, new = header.split("|")
    for item in body.split(";"):
        label, en = item.split("=")
        fr, _, gender = label.partition(":")
        card(fr, en, gender)
    if len(modules) == 1:
        for letter in string.ascii_uppercase:
            card(letter, letter, kind="letter")
        for i in range(101):
            card(number(i), str(i), kind="number")
    modules.append(dict(icon=icon, title=title, grammar=grammar, verbs=[v.replace("_"," ") for v in new.split()]))

from library import conjugations, vocabulary

verbs = conjugations()
assert {v for m in modules for v in m["verbs"]} <= verbs.keys()
modules[1].update(title="Numbers 0–100", grammar="Seventy is sixty plus ten. Eighty is four twenties. Use et before un in 21, 31, 41, 51, 61 and before onze in 71. Only 80 ends in an s.")
for c in cards.values():
    if c["module"] == 1 and c["kind"] != "number":
        c["module"] = 18 if c["kind"] == "letter" else 19

for item in """la lumière:f=light;le sourire:m=smile;la pluie:f=rain;le rêve:m=dream;la plage:f=beach;le papillon:m=butterfly;le bonheur:m=happiness;la forêt:f=forest;le ciel:m=sky;la lune:f=moon;le nuage:m=cloud;la fleur:f=flower;la rivière:f=river;le jardin:m=garden;la liberté:f=freedom;la douceur:f=softness;le voyageur:m=traveller/traveler;la brise:f=breeze;le chemin:m=path;la montagne:f=mountain;le printemps:m=spring""".split(";"):
    label, en = item.split("=")
    fr, gender = label.split(":")
    if not any(c["fr"] == fr for c in cards.values()):
        card(fr, en, gender)
idioms = [x.split("=") for x in """Avoir le cœur sur la main=To be generous
Donner sa langue au chat=To give up guessing
Tomber dans les pommes=To faint
Avoir un coup de foudre=To fall in love at first sight
Poser un lapin=To stand someone up
Avoir la pêche=To feel great
Coûter les yeux de la tête=To cost a fortune
Mettre la main à la pâte=To lend a hand
Être dans la lune=To be daydreaming
Prendre son temps=To take one’s time
Faire la grasse matinée=To sleep in
Avoir du pain sur la planche=To have a lot to do
Casser les pieds=To annoy someone
Voir la vie en rose=To see life through rose-coloured glasses
Jeter l’éponge=To throw in the towel
Avoir la tête dans les nuages=To have your head in the clouds
Raconter des salades=To tell tall tales
Faire d’une pierre deux coups=To achieve two things at once
Avoir le cafard=To feel down
Mettre les pieds dans le plat=To put your foot in it
Prendre la mouche=To take offence
Appeler un chat un chat=To call a spade a spade
Faire la sourde oreille=To turn a deaf ear
Avoir le bras long=To have influential connections
Être au courant=To be in the know
Tourner autour du pot=To beat around the bush
Chercher midi à quatorze heures=To overcomplicate things
Avoir les yeux plus gros que le ventre=To take more food than you can eat
Ne pas être dans son assiette=To feel out of sorts
Pleuvoir des cordes=To rain heavily
Dormir sur ses deux oreilles=To sleep soundly without worrying
Tenir sa langue=To hold your tongue
Avoir un poil dans la main=To be lazy
Mettre de l’eau dans son vin=To tone down your demands
Se serrer la ceinture=To tighten your belt
Passer une nuit blanche=To stay up all night
Coûter la peau des fesses=To cost an arm and a leg
Faire le pont=To take an extra day off for a long weekend
Garder son sang-froid=To keep your cool
Avoir la main verte=To be good at gardening
Couper les cheveux en quatre=To split hairs
Changer d’avis=To change your mind
Prendre ses jambes à son cou=To run for your life
Faire chou blanc=To come up empty-handed
Marcher sur des œufs=To walk on eggshells""".splitlines()]


vocabulary(cards, verbs)
from curriculum import assemble
units=assemble(modules,cards,verbs,number)
from advanced import extend
extend(units,modules,cards,verbs)
from immersion import expand
frames=expand(units,modules,cards,verbs)


from lesson_data import attach
attach(units,modules)
# Keep course-only words searchable alongside the imported lexicon.
for line in (root/'essentials.txt').read_text(encoding='utf8').splitlines():
    unit,gender,fr,*en=line.split('|')
    j=int(unit)
    k=f'{j}-{fr}'
    if k not in cards:
        cards[k]=dict(fr=fr,en=en,gender=gender,kind='word',module=j)
    if k not in modules[j]['keys']:modules[j]['keys'].append(k)
# Keep the original card IDs for existing progress. Only isolate headwords on noun
# cards, after lesson sentences and examples have been assembled.
for card in cards.values():
    if card.get('kind') != 'word' or not card.get('gender'):
        continue
    for prefix in ('le ', 'la ', 'les ', 'l’', "l'", 'un ', 'une ', 'de l’', 'du ', 'mon ', 'ma ', 'mes ', 'cette ', 'ces '):
        if not card['fr'].startswith(prefix):
            continue
        card['originalFr'] = card['fr']
        card['fr'] = card['fr'][len(prefix):]
        if prefix in ('les ', 'mes ', 'ces '):
            card['plural'] = True
        if prefix in ('mon ', 'ma ', 'mes ', 'cette ', 'ces ', 'du ', 'de l’', 'un ', 'une '):
            card['originalEn'] = card['en']
            card['en'] = [text.split(' ', 1)[-1] for text in card['en']]
        break

idiom_examples=[x.split('|') for x in (root/'idiom-examples.txt').read_text(encoding='utf8').splitlines()]
assert len(idiom_examples)==len(idioms)
from enrich import enrich,everyday
everyday(cards,modules,units)
idiom_bands,english=enrich(idioms,idiom_examples,modules)
from revision import revise
revise(units,modules,cards,verbs,english)
from classify import classify
classify(cards,verbs)

async def audio():
    import edge_tts
    import hashlib
    folder = root.parent / "audio"
    folder.mkdir(exist_ok=True)
    for c in cards.values():
        path = folder / (hashlib.sha256(c["fr"].encode()).hexdigest()[:16] + ".mp3")
        if not path.exists():
            tmp = path.with_suffix(".tmp")
            await edge_tts.Communicate(c["fr"], "fr-FR-DeniseNeural").save(str(tmp))
            tmp.replace(path)
        c["audio"] = "audio/" + path.name


if "--audio" in sys.argv:
    asyncio.run(audio())
data = json.dumps(dict(english=english,idiomBands=idiom_bands,idiomExamples=idiom_examples,units=units,modules=modules, cards=cards, verbs=verbs, idioms=idioms), ensure_ascii=False, indent=2)
(root / "generated").mkdir(exist_ok=True)
(root / "generated/course.json").write_text(data, encoding="utf-8")
print(len(cards), "cards")

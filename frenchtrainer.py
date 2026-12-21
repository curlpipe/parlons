import hashlib
import os
import random
import re
import subprocess
import sys
import tempfile
import threading
import time
import tkinter as tk
from tkinter import messagebox, ttk

import requests

try:
    from gtts import gTTS
    HAS_GTTS = True
except Exception:
    HAS_GTTS = False

try:
    import pygame
    pygame.mixer.init()
    HAS_PYGAME = True
except Exception:
    HAS_PYGAME = False

try:
    import pyttsx3
    HAS_PYTTSX3 = True
except Exception:
    HAS_PYTTSX3 = False


# =====================================================================
# 1. FREE API + LOCAL CACHE LAYER (Wiktionary + gTTS)
# =====================================================================

CACHE_DIR = os.path.join(tempfile.gettempdir(), "french_a1_trainer_cache")
os.makedirs(CACHE_DIR, exist_ok=True)

HEADERS = {"User-Agent": "FrenchA1Trainer/1.0 (educational tkinter script)"}

SEED_NOUNS = [
    ("maison", "f", "house"),
    ("livre", "m", "book"),
    ("table", "f", "table"),
    ("chat", "m", "cat"),
    ("chien", "m", "dog"),
    ("voiture", "f", "car"),
    ("pomme", "f", "apple"),
    ("pain", "m", "bread"),
    ("eau", "f", "water"),
    ("ville", "f", "city"),
    ("école", "f", "school"),
    ("ami", "m", "friend"),
    ("amie", "f", "female friend"),
    ("fenêtre", "f", "window"),
    ("porte", "f", "door"),
    ("chaise", "f", "chair"),
    ("rue", "f", "street"),
    ("arbre", "m", "tree"),
    ("fleur", "f", "flower"),
    ("garçon", "m", "boy"),
    ("fille", "f", "girl"),
    ("homme", "m", "man"),
    ("femme", "f", "woman"),
    ("ordinateur", "m", "computer"),
    ("téléphone", "m", "telephone"),
    ("chambre", "f", "bedroom"),
    ("cuisine", "f", "kitchen"),
    ("journée", "f", "day"),
    ("semaine", "f", "week"),
    ("année", "f", "year"),
]


class FreeAPIManager:
    def __init__(self):
        self.gender_cache = {w.lower(): g for w, g, _ in SEED_NOUNS}
        self.nouns = [(w.lower(), g, en) for w, g, en in SEED_NOUNS]
        self.continuation = {
            "Category:French_masculine_nouns": None,
            "Category:French_feminine_nouns": None,
        }
        self._tts_lock = threading.Lock()

    def fetch_wiktionary_category_nouns(self, limit_per_gender: int = 10) -> int:
        """Pull new French nouns from Wiktionary using continuation tokens & deduplication."""
        existing = {n[0].lower() for n in self.nouns}
        added_count = 0
        categories = [
            ("Category:French_masculine_nouns", "m"),
            ("Category:French_feminine_nouns", "f"),
        ]
        for cat, gender in categories:
            try:
                params = {
                    "action": "query",
                    "list": "categorymembers",
                    "cmtitle": cat,
                    "cmlimit": limit_per_gender,
                    "cmnamespace": 0,
                    "format": "json",
                }
                if self.continuation.get(cat):
                    params["cmcontinue"] = self.continuation[cat]

                resp = requests.get(
                    "https://en.wiktionary.org/w/api.php",
                    params=params,
                    headers=HEADERS,
                    timeout=8,
                )
                data = resp.json()
                members = data.get("query", {}).get("categorymembers", [])
                self.continuation[cat] = data.get("continue", {}).get("cmcontinue")

                for m in members:
                    title = m.get("title", "").strip().lower()
                    if not title or " " in title or "'" in title or "-" in title:
                        continue
                    self.gender_cache[title] = gender
                    if title not in existing:
                        existing.add(title)
                        self.nouns.append((title, gender, f"noun ({gender})"))
                        added_count += 1
            except Exception:
                continue
        return added_count

    def speak_french(self, text: str, on_status=None):
        def _worker():
            with self._tts_lock:
                if on_status:
                    on_status("Generating French audio...")
                digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]
                mp3_path = os.path.join(CACHE_DIR, f"{digest}.mp3")

                if HAS_GTTS:
                    try:
                        if not os.path.exists(mp3_path):
                            tts = gTTS(text=text, lang="fr")
                            tts.save(mp3_path)
                        if HAS_PYGAME:
                            pygame.mixer.music.load(mp3_path)
                            pygame.mixer.music.play()
                            while pygame.mixer.music.get_busy():
                                pygame.time.Clock().tick(20)
                            if on_status:
                                on_status("Audio played. Now repeat aloud!")
                            return
                        else:
                            self._play_external(mp3_path)
                            if on_status:
                                on_status("Audio launched. Now repeat aloud!")
                            return
                    except Exception:
                        pass

                if HAS_PYTTSX3:
                    try:
                        engine = pyttsx3.init()
                        for v in engine.getProperty("voices"):
                            if "fr" in v.id.lower() or "french" in v.name.lower():
                                engine.setProperty("voice", v.id)
                                break
                        engine.say(text)
                        engine.runAndWait()
                        if on_status:
                            on_status("Offline TTS played. Repeat aloud!")
                        return
                    except Exception:
                        pass

                if on_status:
                    on_status("TTS unavailable offline; read aloud from text.")

        threading.Thread(target=_worker, daemon=True).start()

    @staticmethod
    def _play_external(path: str):
        if sys.platform.startswith("darwin"):
            subprocess.Popen(["afplay", path])
        elif sys.platform.startswith("win"):
            os.startfile(path)  # type: ignore[attr-defined]
        else:
            subprocess.Popen(["mpg123", path])


# =====================================================================
# 2. FRENCH GRAMMAR & CONJUGATION ENGINE (A1)
# =====================================================================

UNITS = {
    0: "zéro", 1: "un", 2: "deux", 3: "trois", 4: "quatre", 5: "cinq",
    6: "six", 7: "sept", 8: "huit", 9: "neuf", 10: "dix", 11: "onze",
    12: "douze", 13: "treize", 14: "quatorze", 15: "quinze", 16: "seize",
    17: "dix-sept", 18: "dix-huit", 19: "dix-neuf",
}
TENS = {
    20: "vingt", 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante",
}


def number_to_french(n: int) -> str:
    if n < 0:
        return "moins " + number_to_french(-n)
    if n < 20:
        return UNITS[n]
    if n < 100:
        if n < 70:
            ten = (n // 10) * 10
            rem = n % 10
            if rem == 0:
                return TENS[ten]
            if rem == 1:
                return f"{TENS[ten]} et un"
            return f"{TENS[ten]}-{UNITS[rem]}"
        if n < 80:
            rem = n - 60
            if rem == 11:
                return "soixante et onze"
            return f"soixante-{number_to_french(rem)}"
        rem = n - 80
        if rem == 0:
            return "quatre-vingts"
        return f"quatre-vingt-{number_to_french(rem)}"
    if n < 1000:
        hundreds = n // 100
        rem = n % 100
        prefix = "cent" if hundreds == 1 else f"{UNITS[hundreds]} cent"
        if rem == 0 and hundreds > 1:
            prefix += "s"
        return prefix if rem == 0 else f"{prefix} {number_to_french(rem)}"
    if n < 1_000_000:
        thousands = n // 1000
        rem = n % 1000
        prefix = "mille" if thousands == 1 else f"{number_to_french(thousands)} mille"
        return prefix if rem == 0 else f"{prefix} {number_to_french(rem)}"
    millions = n // 1_000_000
    rem = n % 1_000_000
    word = "million" if millions == 1 else "millions"
    prefix = f"{number_to_french(millions)} {word}"
    return prefix if rem == 0 else f"{prefix} {number_to_french(rem)}"


ORDINALS = {
    1: "premier / première", 2: "deuxième", 3: "troisième", 4: "quatrième",
    5: "cinquième", 6: "sixième", 7: "septième", 8: "huitième", 9: "neuvième",
    10: "dixième", 11: "onzième", 20: "vingtième", 21: "vingt et unième",
    30: "trentième", 100: "centième",
}

SUBJECTS = ["je", "tu", "il/elle", "nous", "vous", "ils/elles"]

REGULAR_VERBS = [
    ("parler", "er", "to speak"),
    ("aimer", "er", "to like/love"),
    ("travailler", "er", "to work"),
    ("regarder", "er", "to watch"),
    ("finir", "ir", "to finish"),
    ("choisir", "ir", "to choose"),
    ("réussir", "ir", "to succeed"),
    ("vendre", "re", "to sell"),
    ("attendre", "re", "to wait for"),
    ("répondre", "re", "to answer"),
]

IRREGULAR_CONJUGATIONS = {
    "aller": {
        "group": "er", "en": "to go", "pp": "allé", "aux": "être",
        "present": ["vais", "vas", "va", "allons", "allez", "vont"],
    },
    "être": {
        "group": "ir/aux", "en": "to be", "pp": "été", "aux": "avoir",
        "present": ["suis", "es", "est", "sommes", "êtes", "sont"],
    },
    "avoir": {
        "group": "ir/aux", "en": "to have", "pp": "eu", "aux": "avoir",
        "present": ["ai", "as", "a", "avons", "avez", "ont"],
    },
    "faire": {
        "group": "re", "en": "to do/make", "pp": "fait", "aux": "avoir",
        "present": ["fais", "fais", "fait", "faisons", "faites", "font"],
    },
    "prendre": {
        "group": "re", "en": "to take", "pp": "pris", "aux": "avoir",
        "present": ["prends", "prends", "prend", "prenons", "prenez", "prennent"],
    },
    "venir": {
        "group": "ir", "en": "to come", "pp": "venu", "aux": "être",
        "present": ["viens", "viens", "vient", "venons", "venez", "viennent"],
    },
    "pouvoir": {
        "group": "ir", "en": "to be able to", "pp": "pu", "aux": "avoir",
        "present": ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"],
    },
    "vouloir": {
        "group": "ir", "en": "to want", "pp": "voulu", "aux": "avoir",
        "present": ["veux", "veux", "veut", "voulons", "voulez", "veulent"],
    },
}


def conjugate_regular_present(infinitive: str, subj_idx: int) -> str:
    stem = infinitive[:-2]
    if infinitive.endswith("er"):
        endings = ["e", "es", "e", "ons", "ez", "ent"]
    elif infinitive.endswith("ir"):
        endings = ["is", "is", "it", "issons", "issez", "issent"]
    else:
        endings = ["s", "s", "", "ons", "ez", "ent"]
    return stem + endings[subj_idx]


def past_participle(infinitive: str) -> str:
    if infinitive in IRREGULAR_CONJUGATIONS:
        return IRREGULAR_CONJUGATIONS[infinitive]["pp"]
    if infinitive.endswith("er"):
        return infinitive[:-2] + "é"
    if infinitive.endswith("ir"):
        return infinitive[:-2] + "i"
    if infinitive.endswith("re"):
        return infinitive[:-2] + "u"
    return infinitive


COUNTRIES = [
    ("France", "f", "en France", "de France"),
    ("Canada", "m", "au Canada", "du Canada"),
    ("Japon", "m", "au Japon", "du Japon"),
    ("États-Unis", "pl", "aux États-Unis", "des États-Unis"),
    ("Angleterre", "f", "en Angleterre", "d'Angleterre"),
    ("Italie", "f", "en Italie", "d'Italie"),
    ("Espagne", "f", "en Espagne", "d'Espagne"),
    ("Maroc", "m", "au Maroc", "du Maroc"),
    ("Brésil", "m", "au Brésil", "du Brésil"),
    ("Allemagne", "f", "en Allemagne", "d'Allemagne"),
]

CE_ITEMS = [
    ("ce", "livre", "m", "book"),
    ("cet", "arbre", "m-vowel", "tree"),
    ("cet", "ordinateur", "m-vowel", "computer"),
    ("cette", "maison", "f", "house"),
    ("cette", "école", "f-vowel", "school"),
    ("ces", "livres", "pl", "books"),
]

ADJ_PLACEMENT = [
    ("un grand homme", "a great/tall man"),
    ("une voiture rouge", "a red car"),
    ("un nouveau téléphone", "a new phone"),
    ("une chanson française", "a French song"),
    ("une petite maison", "a small house"),
    ("un film intéressant", "an interesting film"),
]

GENDER_SUFFIX_RULES = [
    ("chanteur", "chanteuse", "singer"),
    ("acteur", "actrice", "actor"),
    ("boulanger", "boulangère", "baker"),
    ("musicien", "musicienne", "musician"),
    ("fatigué", "fatiguée", "tired"),
    ("sportif", "sportive", "athletic"),
    ("naturel", "naturelle", "natural"),
    ("heureux", "heureuse", "happy"),
    ("grand", "grande", "tall/big"),
    ("petit", "petite", "small"),
    ("gris", "grise", "grey"),
    ("américain", "américaine", "American"),
    ("français", "française", "French"),
]

ETRE_VERBS = [
    ("aller", "allé", "went"),
    ("venir", "venu", "came"),
    ("arriver", "arrivé", "arrived"),
    ("partir", "parti", "left"),
    ("entrer", "entré", "entered"),
    ("sortir", "sorti", "went out"),
    ("rester", "resté", "stayed"),
    ("tomber", "tombé", "fell"),
]


# =====================================================================
# 3. QUESTION GENERATOR FOR ALL 15 MODES
# =====================================================================

MODES = [
    "Numbers 1-99",
    "Numbers 100-9999",
    "Numbers 10000-999999",
    "Numbers 1000000+",
    "Regular -er -ir -re Present",
    "Irregular -er -ir -re Present",
    "Past Participles",
    "Countries & Prepositions",
    "Ce vs Cet vs Cette",
    "Adjective Placement",
    "Passé Composé Agreement",
    "Passé Composé Être vs Avoir",
    "Masculine / Feminine Endings",
    "Ordinal Numbers",
]

NUMBER_MODES = {
    "Numbers 1-99",
    "Numbers 100-9999",
    "Numbers 10000-999999",
    "Numbers 1000000+",
}


def generate_question(mode: str, api: FreeAPIManager):
    if mode == "Numbers 1-99":
        n = random.randint(1, 99)
        return {"fr": number_to_french(n), "en": str(n)}

    if mode == "Numbers 100-9999":
        n = random.randint(100, 9999)
        return {"fr": number_to_french(n), "en": f"{n:,}"}

    if mode == "Numbers 10000-999999":
        n = random.randint(10_000, 999_999)
        return {"fr": number_to_french(n), "en": f"{n:,}"}

    if mode == "Numbers 1000000+":
        n = random.choice([
            1_000_000, 2_000_000, 1_500_000,
            random.randint(1_000_000, 95_000_000),
        ])
        return {"fr": number_to_french(n), "en": f"{n:,}"}

    if mode == "Regular -er -ir -re Present":
        inf, _, en = random.choice(REGULAR_VERBS)
        idx = random.randrange(len(SUBJECTS))
        subj = SUBJECTS[idx]
        conj = conjugate_regular_present(inf, idx)
        prefix = "j'" if subj == "je" and conj[0] in "aeiouyhâêîôû" else f"{subj} "
        return {"fr": f"{prefix}{conj}", "en": f"{subj} ({en} - present)"}

    if mode == "Irregular -er -ir -re Present":
        inf, meta = random.choice(list(IRREGULAR_CONJUGATIONS.items()))
        idx = random.randrange(len(SUBJECTS))
        subj = SUBJECTS[idx]
        conj = meta["present"][idx]
        prefix = "j'" if subj == "je" and conj[0] in "aeiouyhâêîôû" else f"{subj} "
        return {"fr": f"{prefix}{conj}", "en": f"{subj} ({meta['en']} - irregular present)"}

    if mode == "Past Participles":
        if random.random() < 0.5:
            inf, _, en = random.choice(REGULAR_VERBS)
            return {"fr": past_participle(inf), "en": f"past participle of {inf} ({en})"}
        inf, meta = random.choice(list(IRREGULAR_CONJUGATIONS.items()))
        return {"fr": meta["pp"], "en": f"past participle of {inf} ({meta['en']})"}

    if mode == "Countries & Prepositions":
        country, _, prep_to, prep_from = random.choice(COUNTRIES)
        ask_from = random.random() < 0.4
        return {
            "fr": prep_from if ask_from else prep_to,
            "en": f"from {country}" if ask_from else f"to/in {country}",
        }

    if mode == "Ce vs Cet vs Cette":
        det, noun, _, en = random.choice(CE_ITEMS)
        return {"fr": f"{det} {noun}", "en": f"this/that {en}"}

    if mode == "Adjective Placement":
        fr, en = random.choice(ADJ_PLACEMENT)
        return {"fr": fr, "en": en}

    if mode == "Passé Composé Agreement":
        subj, aux, suffix, en_label = random.choice([
            ("elle", "est", "e", "she arrived"),
            ("elles", "sont", "es", "they (fem.) arrived"),
            ("ils", "sont", "s", "they (masc.) arrived"),
            ("il", "est", "", "he arrived"),
        ])
        return {"fr": f"{subj} {aux} arrivé{suffix}", "en": en_label}

    if mode == "Passé Composé Être vs Avoir":
        if random.random() < 0.5:
            _, pp, en = random.choice(ETRE_VERBS)
            return {"fr": f"elle est {pp}e", "en": f"she {en} (être)"}
        inf, _, en = random.choice(REGULAR_VERBS)
        return {"fr": f"j'ai {past_participle(inf)}", "en": f"I {en} (avoir)"}

    if mode == "Masculine / Feminine Endings":
        m_word, f_word, en = random.choice(GENDER_SUFFIX_RULES)
        if random.random() < 0.5:
            return {"fr": f_word, "en": f"feminine of {m_word} ({en})"}
        return {"fr": m_word, "en": f"masculine ({en})"}

    num, fr_ord = random.choice(list(ORDINALS.items()))
    return {"fr": fr_ord, "en": f"{num}th / ordinal {num}"}


# =====================================================================
# 4. TKINTER APP
# =====================================================================

class FrenchTrainerApp(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("French A1 Trainer (Tkinter)")
        self.geometry("920x620")

        self.api = FreeAPIManager()
        self.current_mode = None
        self.current_skill = "Reading"
        self.current_q = None
        self.answered_current = False
        self.question_start_time = None

        # Speed stats: overall list of durations, per-mode list of durations
        self.all_times = []
        self.mode_times = {m: [] for m in MODES}

        self._build_top_bar()
        self.container = ttk.Frame(self, padding=16)
        self.container.pack(fill="both", expand=True)

        self.stats_bar = ttk.Frame(self, padding=(12, 8))
        self.stats_bar.pack(fill="x", side="bottom")
        self.stats_lbl = ttk.Label(
            self.stats_bar,
            text="Speed — Overall avg: — | Mode snapshots (every 10): —",
            font=("Helvetica", 10),
            wraplength=890,
        )
        self.stats_lbl.pack(anchor="w")

        self.show_home()

    def _build_top_bar(self):
        bar = ttk.Frame(self, padding=(12, 8))
        bar.pack(fill="x")

        self.return_btn = ttk.Button(bar, text="← Return to Home", command=self.show_home)
        self.return_btn.pack(side="left")

        self.header_lbl = ttk.Label(bar, text="French A1 Trainer", font=("Helvetica", 15, "bold"))
        self.header_lbl.pack(side="left", padx=16)

        self.sync_btn = ttk.Button(bar, text="Sync Wiktionary Nouns", command=self._sync_nouns)
        self.sync_btn.pack(side="right")

    def _sync_nouns(self):
        self.sync_btn.config(state="disabled", text="Syncing...")

        def _task():
            added = self.api.fetch_wiktionary_category_nouns(limit_per_gender=10)
            self.after(0, lambda: self._on_sync_done(added))

        threading.Thread(target=_task, daemon=True).start()

    def _on_sync_done(self, added: int):
        self.sync_btn.config(state="normal", text="Sync Wiktionary Nouns")
        messagebox.showinfo("Wiktionary Sync", f"Added {added} new nouns (total: {len(self.api.nouns)}).")

    def _clear_container(self):
        for w in self.container.winfo_children():
            w.destroy()

    def _format_mode_snapshots(self, mode: str) -> str:
        times = self.mode_times.get(mode, [])
        if not times:
            return "—"
        parts = []
        full_batches = len(times) // 10
        for b in range(full_batches):
            chunk = times[b * 10 : (b + 1) * 10]
            avg = sum(chunk) / len(chunk)
            parts.append(f"{b * 10 + 1}–{(b + 1) * 10}: {avg:.1f}s")
        rem = times[full_batches * 10 :]
        if rem:
            start = full_batches * 10 + 1
            parts.append(f"{start}–{start + len(rem) - 1} (pending): {sum(rem)/len(rem):.1f}s")
        return ", ".join(parts)

    def refresh_stats_bar(self):
        overall = f"{sum(self.all_times)/len(self.all_times):.1f}s ({len(self.all_times)} answered)" if self.all_times else "—"
        if self.current_mode:
            snap = self._format_mode_snapshots(self.current_mode)
            text = f"Speed — Overall avg: {overall} | {self.current_mode} snapshots (every 10): {snap}"
        else:
            active_snaps = [
                f"{m}: {self._format_mode_snapshots(m)}"
                for m in MODES
                if self.mode_times[m]
            ]
            snap_str = " ; ".join(active_snaps) if active_snaps else "—"
            text = f"Speed — Overall avg: {overall} | Mode snapshots: {snap_str}"
        self.stats_lbl.config(text=text)

    def show_home(self):
        self.current_mode = None
        self.return_btn.state(["disabled"])
        self.header_lbl.config(text="French A1 Trainer — Select a Mode")
        self._clear_container()

        info = ttk.Label(
            self.container,
            text="Choose a mode below. Every mode supports Reading, Listening, Writing, and Speaking.",
            font=("Helvetica", 11),
        )
        info.pack(anchor="w", pady=(0, 12))

        grid = ttk.Frame(self.container)
        grid.pack(fill="both", expand=True)

        cols = 3
        for idx, mode in enumerate(MODES):
            r, c = divmod(idx, cols)
            btn = ttk.Button(grid, text=mode, command=lambda m=mode: self.open_mode(m))
            btn.grid(row=r, column=c, padx=8, pady=8, sticky="nsew", ipadx=8, ipady=16)

        for c in range(cols):
            grid.columnconfigure(c, weight=1)
        rows = (len(MODES) + cols - 1) // cols
        for r in range(rows):
            grid.rowconfigure(r, weight=1)

        self.refresh_stats_bar()

    def open_mode(self, mode: str):
        self.current_mode = mode
        self.return_btn.state(["!disabled"])
        self.header_lbl.config(text=f"Mode: {mode}")
        self._clear_container()

        skill_bar = ttk.Frame(self.container)
        skill_bar.pack(fill="x", pady=(0, 12))
        for skill in ["Reading", "Listening", "Writing", "Speaking"]:
            b = ttk.Button(skill_bar, text=skill, command=lambda s=skill: self.set_skill(s))
            b.pack(side="left", padx=4)

        self.skill_lbl = ttk.Label(self.container, text="", font=("Helvetica", 12, "bold"))
        self.skill_lbl.pack(anchor="w", pady=(0, 8))

        self.prompt_lbl = ttk.Label(self.container, text="", font=("Helvetica", 18), wraplength=840)
        self.prompt_lbl.pack(pady=16)

        self.answer_var = tk.StringVar()
        self.entry = ttk.Entry(self.container, textvariable=self.answer_var, font=("Helvetica", 14), width=42)
        self.entry.pack(pady=12)
        self.entry.bind("<Return>", lambda _e: self.on_enter())

        action_bar = ttk.Frame(self.container)
        action_bar.pack(pady=6)

        self.listen_btn = ttk.Button(action_bar, text="🔊 Listen (FR)", command=self.play_audio)
        self.listen_btn.pack(side="left", padx=6)

        self.check_btn = ttk.Button(action_bar, text="Check Answer", command=self.check_answer)
        self.check_btn.pack(side="left", padx=6)

        self.next_btn = ttk.Button(action_bar, text="Next Question", command=self.next_question)
        self.next_btn.pack(side="left", padx=6)

        self.feedback_lbl = ttk.Label(self.container, text="", font=("Helvetica", 12), wraplength=840)
        self.feedback_lbl.pack(pady=14)

        self.set_skill("Reading")
        self.refresh_stats_bar()

    def set_skill(self, skill: str):
        self.current_skill = skill
        self.skill_lbl.config(text=f"Skill: {skill}")
        self.next_question()

    def next_question(self):
        if not self.current_mode:
            return
        self.current_q = generate_question(self.current_mode, self.api)
        self.answered_current = False
        self.question_start_time = time.perf_counter()
        self.answer_var.set("")
        self.feedback_lbl.config(text="")

        q = self.current_q
        if self.current_skill == "Reading":
            self.prompt_lbl.config(text=f"FR → EN:  {q['fr']}")
            self.expected = q["en"]
            self.entry.state(["!disabled"])
            self.entry.focus_set()
        elif self.current_skill == "Writing":
            self.prompt_lbl.config(text=f"EN → FR:  {q['en']}")
            self.expected = q["fr"]
            self.entry.state(["!disabled"])
            self.entry.focus_set()
        elif self.current_skill == "Listening":
            if self.current_mode in NUMBER_MODES:
                self.prompt_lbl.config(text="Press Listen (FR), then type digits or French words.")
            else:
                self.prompt_lbl.config(text="Press Listen (FR), then type what you hear.")
            self.expected = q["fr"]
            self.entry.state(["!disabled"])
            self.entry.focus_set()
            self.play_audio()
        else:  # Speaking
            self.prompt_lbl.config(text=f"Repeat aloud:  {q['fr']}")
            self.expected = q["fr"]
            self.entry.state(["disabled"])
            self.feedback_lbl.config(text=f"Meaning: {q['en']} — Listen, repeat aloud, then press Enter or Next Question.")
            self.play_audio()

    def play_audio(self):
        if not self.current_q:
            return
        text = self.current_q["fr"]
        self.api.speak_french(
            text,
            on_status=lambda msg: self.after(0, lambda m=msg: self.feedback_lbl.config(text=m)),
        )

    def on_enter(self):
        if self.current_skill == "Speaking":
            self.next_question()
            return
        if self.answered_current:
            self.next_question()
        else:
            self.check_answer()

    def check_answer(self):
        if not self.current_q or self.current_skill == "Speaking":
            return

        elapsed = (
            time.perf_counter() - self.question_start_time
            if self.question_start_time is not None
            else 0.0
        )
        if not self.answered_current:
            self.all_times.append(elapsed)
            self.mode_times[self.current_mode].append(elapsed)
            self.refresh_stats_bar()

        user_ans = self.answer_var.get().strip().lower()
        exp = self.expected.strip().lower()
        norm_user = re.sub(r"[, -]+", " ", user_ans)
        norm_exp = re.sub(r"[, -]+", " ", exp)

        is_match = norm_user == norm_exp or (norm_user and norm_user in norm_exp)

        if not is_match and self.current_skill == "Listening" and self.current_mode in NUMBER_MODES:
            digits_user = re.sub(r"[\s,\u00a0\u202f]+", "", user_ans)
            digits_exp = re.sub(r"[\s,\u00a0\u202f]+", "", self.current_q["en"].lower())
            if digits_user.isdigit() and digits_user == digits_exp:
                is_match = True

        speed_note = f"[{elapsed:.1f}s]"
        if is_match:
            self.feedback_lbl.config(
                text=f"✓ Correct! {speed_note} FR: {self.current_q['fr']} | EN: {self.current_q['en']} (Press Enter for next)"
            )
        else:
            extra = f" or {self.current_q['en']}" if self.current_mode in NUMBER_MODES else ""
            self.feedback_lbl.config(
                text=f"✗ Not quite. {speed_note} Expected: {self.expected}{extra} (Press Enter for next)"
            )
        self.answered_current = True


if __name__ == "__main__":
    app = FrenchTrainerApp()
    app.mainloop()
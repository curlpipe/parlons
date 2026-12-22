# Parlons

Install Node.js 20+ with npm. Run `npm ci` once, then `npm run dev`. Visit http://127.0.0.1:4173. The development command builds once and serves the result. After edits, run `npm run build` in another terminal and refresh. Open the built pages directly for offline use. File storage varies by browser.

## Where to edit

| Task | Start here |
| --- | --- |
| Welcome page and samples | `index.html`, `src/welcome/` |
| Navigation, deep links and history | `src/main.jsx`, `src/routes.js`, `vercel.json` |
| Learning path, lesson, library and statistics | `src/ui/` |
| Progress rules, scheduling and lesson activities | `src/engine/` |
| Audio, questions and games | `src/practice/` |
| Additional screens and exercise launchers | `src/screens/` |
| Browser storage and portable backups | `src/storage/` |
| Presentation | `src/styles/app.css` |
| Course text and browser tables | `data/*.txt`, `data/browser/` |
| Python course generation | `tools/` |
| Loading and caching | `src/load.js`, `build-site.cjs` |
| Cultural context by lesson | `data/browser/culture-context.txt`, `src/content/culture.js` |
| Vocabulary and phrase classification | `tools/classify.py`, `src/screens/decks.js` |
| Activity explanations and verb tables | `src/content/lesson-help.js`, `data/browser/tense-steps.js` |
| Lesson explanations | `data/browser/grammar/<level>.txt`, `src/content/guides.js` |
| A meaning specific to one lesson | `data/browser/senses.txt`, `scripts/lessons.cjs` |
| Idiom situations | `data/browser/scenarios.txt`, `src/screens/today.js` |

For the following content tables, edit a single line and run `npm run build`. No Python regeneration is needed. Search by lesson ID followed by a pipe or by the French expression.

- Cultural context uses `id|paragraph`. The first paragraph, example and source remain with the original note.
- For B1 through C2, `grammar/reasoning.txt` adds a worked example for each unit using `source lesson ID|reasoning|French|English|analysis`.
- Grammar rows contain `id|heading|explanation|French A|English A|French B|English B|tip`. Use **bold** with double asterisks in the explanation or tip. The build checks every path lesson against its CEFR file.
- Vocabulary rows contain `id|French|preferred English/other accepted answer`. The same scheduling key works across contexts. Check both the deck and a writing question after changing a meaning.
- Situation rows contain `expression|scene one|scene two|scene three`. Each scene cues the spoken example in the idiom collection. The learner can compare a differently worded answer with that model.

The HTTP loader fetches compressed JSON and reads progress concurrently. The course filename changes with the data, so a UI-only release can reuse the cached course. Direct file launches and older browsers use the JavaScript copy.

React Router owns navigation. Practice rounds keep the launcher's URL so a refresh returns to a stable page. Existing exercise templates still use shared JavaScript functions and inline handlers. Their load order is defined in [the build script](build-site.cjs). Add new screens in React. For a focused edit, start with the relevant row above and skip generated files, source archives and bundled icons.

## Publish on Vercel

Use this directory as the project root. [vercel.json](vercel.json) runs `npm run build`, serves `dist/` and routes app URLs to the React entry point. Retain `data/generated/course.json` in version control. Deployments need no Python, backend or API keys. The public welcome page loads separately from the course. Old app.html links still work. Microphone access needs HTTPS or localhost.

## Moving progress

Dexie stores progress in IndexedDB. The first app visit reads an existing `parlons` localStorage save on the same origin and keeps that original copy. Later changes go to IndexedDB. The fallback when IndexedDB is unavailable uses localStorage. Clearing site data erases progress.

Before changing domain, port or browser profile, download a JSON backup from **Statistics → Move or back up progress**. Load it there on the new site. Import replaces current progress. For debugging, [the unlocked backup](parlons-debug-unlocked.json) opens 178 lessons and six exams with only the final lesson marked complete. Use a separate browser profile to protect real progress.

## Learning

- Learn has 46 units and 178 lessons. A1 has 51, A2 has 40, B1 has 21, B2 has 18, and C1 and C2 each have 24. Open a unit to see its lessons and combined deck. Each level has a cumulative Preposition Buster review.
- Daily practice offers up to 200 questions, including global and weak-area review, previously studied conjugations and current lesson work. It continues into newly unlocked lessons and stops at an exam or when the current material is exhausted.
- Word and idiom picks stay fixed for the local calendar day. **Practise in context** offers five exercises, ending with a translation at your current level. Compare alternative translations with the model and self-assess.
- Every item must be attempted and the latest answers must reach 80% within each required activity. Revealing answers gives no credit. Correcting a mistake replaces that item’s result. Previously completed lessons stay complete. New required work can change the next suggested lesson.
- Each seen vocabulary item has four independent schedules shared by themed and global decks. Only attempted skills are scheduled. A correct answer starts at about a day, progressing to 3, 7, 15, 32, 65 and 125 days with up to 30% timing variation and spacing between skills. Browsing, listening and revealing answers leave the global deck unchanged. Explicit saves and graded attempts add cards. A missed answer returns after roughly six hours or more. Each day the app recommends at most 15 distinct words, one skill per word, in batches up to the chosen session size. The remaining backlog carries forward. Deck workouts also allow early practice.
- Library → Conjugation opens all 3,283 verbs (141 reflexive) across 11 tenses and moods. Choose a family, search by French or English, select a tense or open a reference entry to drill that verb. Course verbs uses completed lessons and the starter verbs. Opening the conjugator from a verb lesson selects its specific verbs and tense.
- Answers ignore case. French spelling counts, including accents. Hear it asks for French transcription. Number and phone drills still accept digits. Write it shows (m) or (f) when a gender is known. Read it and Write it automatically play the French model after grading. English answers use the translations and alternatives in the course. Speaking uses self-assessment. Allow microphone access to replay a recording, or speak aloud and compare with the model. Recordings stop after 15 seconds and are discarded on leaving the question.
- Audio uses the browser's French speech synthesis voice. The available voices and any network requirements depend on the browser and operating system. If needed, install a French voice and restart your browser. Use localhost or HTTPS if the browser blocks microphone access.
- Scores, timings, recent activity and review schedules are stored locally in your browser. Clearing site data erases progress. There is no cloud sync.

## Dictionaries, grammar and progress

Open **Expressions & sentences** from Library or the word library. Filter by level and category, search in French or by English gloss where supplied, play the audio or start idiom practice. Sentences show their source lesson. Levels indicate where items occur in the course, with suggested levels for standalone content. Word search ignores accents, spaces and hyphens. Add new lesson words in essentials.txt and rebuild.

Each lesson has a grammar guide with two translated examples and a usage note. Statistics ranks lessons by accuracy with the number of attempts shown. Earlier records with a known vocabulary card are matched to the first lesson that teaches it. Daily practice reserves sentence questions for up to three accessible core lessons below 80%.

Each level ends with a 20-question exam. Pass with at least 16 correct to progress. Retakes keep your best score. Completing C2 also requires its exam. The placement test can still establish a starting level, but it cannot bypass an exam already due. Exam results are local practice indicators without official CEFR certification.

**Grammar games** offers 60 exercises covering articles, partitives, prepositions and pronouns. The daily round mixes these with lesson activities. Choose **Review mistakes** at the end of a round to repeat missed items, including revealed answers. A correction round keeps the original score and cannot award a pass. You can retry a full exam for credit.

The expressions collection includes 500 idioms, conversational turns and proverbs. See expressions.txt for additional entries. New everyday vocabulary and earlier introductions are maintained in everyday.txt. Old card IDs are retained for learners with existing review schedules.

## Placement and immersion

Choose **Level test** under Learn for 60 questions across six bands. Each includes multiple choice, dictation, recall and written grammar. Choose **Not sure** to skip. A score of 75% advances to the next band. Partial scores place you within the first band below the threshold. Placement unlocks earlier material and preserves previous access. Lesson completion still requires passing the lesson.

The 178 lessons include 7,965 base examples plus bilingual sentences from grammar and culture notes. Edit `data/browser/vocabulary-plan.txt` for reviewed placements and `lesson-idioms.txt` for lesson assignments. Idiom IDs are zero-based scenario rows. Keep the original utterance in the scenario source and put dictionary forms in `idiom-forms.txt`. Merged workshops retain the examples from their component lessons. Some examples are automatically selected and translated, so individual glosses and level estimates may need review. See [sources](sources/README.md).
 
## Session settings and dictation

Library → Practice settings & help → Cards per session saves a default limit of 5, 10, 15, 20, 30 or 50. The initial setting is 50. Short decks, single-verb exercises and two-question conversations may finish sooner. Exit and Done return to the screen that launched the session.

For cards with a review history, the selector samples without replacement. Longer intervals since an answer, a higher fraction of errors and a due review increase the odds. Themed practice stays inside its selection. Daily sessions can also bring in earlier lessons. Older saved answers are imported with day-level timing.

From the letter and number lessons you can choose these drills.

- Random numbers draws new examples up to one trillion. All numbers balances the ranges to keep small numbers in rotation. Up to a third of a session can revisit previous difficulties. The 1,046 permanent number cards share progress with the random generator.
- Phone numbers uses synthetic domestic ten-digit strings in five spoken pairs. Leading zeroes are spoken explicitly. Type all digits or record yourself and compare with the model.
- Email dictation uses fictional addresses with arobase, point, tiret and tiret bas.
- Letter dictation plays 3 to 16 letter names. Case and spaces are ignored. Replay uses the original sequence. Slower replay gives extra time between parts.

## Extra practice

- Numbers is one seven-lesson unit, covering digits, teens, 20–29, multiples of ten and cumulative ranges ending at 99, 999 and one trillion.
- Library → Word library has over 18,000 vocabulary cards, organized by part of speech in sets of 50. Search French or English, practice the current set, or add individual words to the global deck. General global review intentionally spans all topics.
- The library extends beyond the guided A1–C2 syllabus. Dictionary translations may not cover every synonym. The conjugator uses one meaning and auxiliary per verb, for example sortir for going out and passer for spending time. Impersonal falloir and weather pleuvoir use il.

## Course data

Run `python tools/build.py` with Python 3.10+ to regenerate `data/generated/course.json` offline. Then run `npm run build` to refresh the site. Text inputs live in `data/` and Python modules in `tools/`. See [dataset credits](data/sources/README.md). It parses original lesson material from course.txt, generates numbers and verb forms and includes daily words and idioms. Each pair of lines defines a module header and semicolon-separated cards. Optional :m and :f mark gender. A slash separates accepted English answers. Card identifiers depend on module index and French text.

The learning path is assembled by curriculum.py. Edit topics.txt for thematic cards and sentence gaps, actions.txt for verb groups, situations.txt for short conversations, context.txt for sense corrections and extensions.txt for extra decks. Existing card IDs and original lesson IDs 0–15 are preserved. New lesson IDs follow generation order, so reordering the source rows requires a saved-progress migration. Four older prompts are archived but retained in course.json for historic statistics.

B-level materials live in b-path.txt, b-scenes.txt, b-meanings.txt and reflexives.txt. advanced.py joins these with sources/glosses.json and Lefff. To regenerate that intermediate glossary from sources/fr-en.zip run `python tools/import_words.py` before `python tools/build.py`. B-level pack allocation is approximate, based on frequency and English semantic categories. The generated glossary and conjugations have not been individually reviewed. A vocabulary count does not imply verified CEFR mastery.

Immersion content is appended by immersion.py using grammar.txt, c-topics.txt, c-scenes.txt, and the five sentence-pattern files. The vocabulary count excludes multiword entries, all non-infinitive forms found in the Lefff paradigms (even where a noun has the same spelling), and recognisable plural and feminine variants. This is an automated estimate, not a hand-verified lemma count. To regenerate sources/expanded.json run `python tools/import_words.py --expanded`. The generated glossary and optional WordNet groupings can contain context or classification errors.

For optional pre-generated vocabulary audio, install `edge-tts` in a Python environment and run `python tools/build.py --audio`. This sends the French course text to an external speech service and caches MP3s in audio/. Service availability and terms apply. Keep that directory with the generated files. A normal build restores browser synthesis. Idioms, conjugations, dynamic sequences and slow replay use browser synthesis.

Lucide icon data is bundled under [its license](lucide-LICENSE.txt). The Paris illustration is an original SVG.

## Checks

Run `npm test` with Google Chrome installed. Playwright uses isolated browser profiles and a simulated microphone. Set PREVIEWS=1 to refresh screenshots in `docs/previews/`. Run `node tests/migration.cjs` against an existing build for a focused check of storage, backup import and route history.

## Course updates

Edit themes in `themes.txt` and beginner sentence frames in `beginner-lines.txt` and `verb-lines.txt`. Running `python tools/build.py` regenerates [the vocabulary audit](vocabulary-audit.md). Ranks come from exact forms in the local frequency list. Topic fit and prerequisites determine placement. Unranked adverbs use stem frequency as a fallback. Supplementary vocabulary is available within lessons without increasing the mandatory round length.

The grammar additions use the local open language course as a topic checklist. Country and island usage follows the Québec language office’s [country list](https://vitrinelinguistique.oqlf.gouv.qc.ca/21941/les-noms-propres/noms-geographiques-et-gentiles/liste-de-noms-de-pays) and [island guidance](https://vitrinelinguistique.oqlf.gouv.qc.ca/23913/la-syntaxe/les-prepositions/preposition-devant-un-nom/les-prepositions-devant-un-nom-dile).

The final path is organised by `tree.py`, `themes_tree.py` and `integrate.py`. Edit `advanced-notes.txt` for the paired B2–C2 grammar examples. Regenerate the course after editing these files. The frequency audit records the initial vocabulary changes before the final regrouping.

## Integrated lessons and civic practice

Each lesson combines its original exercise banks using their saved item slots. The full lesson button runs every activity without the usual round limit. Individual activities still follow the selected session length. The level exam remains separate.

Culture notes live in `data/browser/culture.js` and `culture-notes.txt`. Library includes 40 original French civic practice questions in `data/browser/civic.txt` covering the [five official themes](https://formation-civique.interieur.gouv.fr/examen-civique/informations-g%C3%A9n%C3%A9rales-sur-lexamen-civique/). These exercises are a study aid. For the official list, consult the [Ministry of the Interior](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html).

## Adding lesson material

Open **Library → Developer panel** and select the level, unit and lesson. Copy the prompt into an AI tool and paste its JSON reply back into the panel. Use a smaller word count if the reply is truncated. Review the level, translations and examples before applying them. The checker matches French text across the course, ignoring case, apostrophe style, œ/oe, spacing and final punctuation. It keeps accents distinct. It cannot assess meaning or grammatical accuracy.

**Add to this browser** stores packs in local storage on this origin. Export local packs separately from progress. When moving browsers, restore the packs before importing any progress that refers to their cards. **Download clean JSON** saves the current validated additions without installing them.

The developer panel appears only on localhost or a loopback address. Run `npm run dev`, open the address printed by the server, and choose **Save to repository** after validating the fenced JSON reply. **Save all local packs to repository** also accepts earlier browser-only imports. The local server validates and appends new rows to [data/browser/imports.json](data/browser/imports.json). Reload the course to see the saved content, then review and commit that file. Keep earlier packs in order to preserve progress slots. The next static build includes the additions automatically. No write endpoint is deployed.

The prompt includes the unit outline, the selected grammar and the existing Francophonie note. Word imports accept only nouns (`m`, `f`), infinitives (`v`), adjectives (`adj`) and adverbs (`adv`). A French function-word list filters common misclassifications independently of the suggested tag. The optional `culture` rows contain a title, an English explanation and a bilingual example. Review cultural claims before saving. Imported sentences and worked examples provide translation, reading and dictation exercises, plus word ordering and cloze practice when suitable.

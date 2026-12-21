# Parlons

Visit the [welcome page](index.html) for a tour and an interactive sample, or open [app.html](app.html) in Chrome or Edge. No build, server, API key or account is required. For a stable storage origin, run `python -m http.server 8000 --bind 127.0.0.1` in this directory and visit http://127.0.0.1:8000. Keep using the same browser and URL. File URL storage behavior varies by browser.

## Publish on Vercel

Use this folder as the project root. Import it through Git or run the Vercel CLI from here after signing in. The [static configuration](vercel.json) uses the Other preset, builds with `node build-site.cjs` and serves `dist`. Keep the existing course.js in the upload. No npm dependencies, Python installation, server functions, external database, environment variables or API keys are needed. The landing page opens at `/`, the app at `/app.html`, and the old welcome.html shortcut returns to the landing page.

The [build script](build-site.cjs) compacts the generated course and copies the HTML, scripts, styles, illustration and data notices. The [deployment filter](.vercelignore) keeps the local model, source archives, tests and authoring tools out of CLI uploads. Keep the output directory dedicated to this build. Check that the project settings do not override the configured build or restrict access to the production domain. See [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json) and [deployment exclusions](https://vercel.com/docs/deployments/vercel-ignore). The app and its course are public on an unrestricted deployment. The data credits and licences remain accessible through the landing page.

Use `node build-site.cjs` followed by `node test-site.cjs` for local HTTP verification with the test dependencies described below. To preview manually, run `python -m http.server 8000 --bind 127.0.0.1 --directory dist`. The landing page does not fetch the course until a learner opens the app. Speech synthesis depends on the browser’s available French voices. Recording requires microphone permission and a secure context such as the Vercel HTTPS domain or localhost.

### Moving progress

Progress stays in localStorage on the current browser and origin. A different hostname, browser profile, private session or file path may have a separate history. Keep using the same production domain. To migrate, choose **Download progress** on the old landing page when shown, or open **Statistics → Move or back up progress**. On the destination, open the same Statistics section and select the JSON backup. Confirming replaces the destination history. The browser reads the file locally. Keep a backup before clearing site data or changing URLs.

## Learning

- Learn has 46 units and 178 lessons. A1 has 51, A2 has 40, B1 has 21, B2 has 18, and C1 and C2 each have 24. Open a unit to see its lessons and combined deck. Each level has a cumulative Preposition Buster review.
- Daily practice offers up to 200 questions, including global and weak-area review, previously studied conjugations and current lesson work. It continues into newly unlocked lessons and stops at an exam or when the current material is exhausted.
- Word and idiom picks stay fixed for the local calendar day. **Practise in context** offers five exercises, ending with a translation at your current level. Compare alternative translations with the model and self-assess.
- Every item must be attempted and the latest answers must reach 80% within each required activity. Revealing answers gives no credit. Correcting a mistake replaces that item’s result. Previously completed lessons stay complete. New required work can change the next suggested lesson.
- Each seen vocabulary item has four independent schedules shared by themed and global decks. Only attempted skills are scheduled. A correct answer starts at about a day, progressing to 3, 7, 15, 32, 65 and 125 days with up to 30% timing variation and spacing between skills. Browsing, listening and revealing answers leave the global deck unchanged. Explicit saves and graded attempts add cards. A missed answer returns after roughly six hours or more. Each day the app recommends at most 15 distinct words, one skill per word, in batches up to the chosen session size. The remaining backlog carries forward. Deck workouts also allow early practice.
- Library → Conjugation opens all 3,283 verbs (141 reflexive) across 11 tenses and moods. Choose a family, search by French or English, select a tense or open a reference entry to drill that verb. Course verbs uses completed lessons and the starter verbs. Opening the conjugator from a verb lesson selects its specific verbs and tense.
- Answers ignore case. French spelling counts, including accents. Hear it asks for French transcription. Number and phone drills still accept digits. Write it shows (m) or (f) when a gender is known. Read it and Write it automatically play the French model after grading. English answers use the translations and alternatives in the course. Speaking uses self-assessment. Allow microphone access to replay a recording, or speak aloud and compare with the model. Recordings stop after 15 seconds and are discarded on leaving the question.
- Audio uses the browser's French speech synthesis voice. The available voices and any network requirements depend on the browser and operating system. If needed, install a French voice and restart your browser. Use localhost or HTTPS if the browser blocks microphone access.
- Scores, timings, recent activity and review schedules are stored in localStorage under `parlons`. Clearing site data erases progress. There is no cloud sync.

## Dictionaries, grammar and progress

Open **Expressions & sentences** from Library or the word library. Filter by level and category, search in French or by English gloss where supplied, play the audio or start idiom practice. Sentences show their source lesson. Levels indicate where items occur in the course, with suggested levels for standalone content. Word search ignores accents, spaces and hyphens. Add new lesson words in essentials.txt and rebuild.

Each lesson has a grammar guide with two translated examples and a usage note. Statistics ranks lessons by accuracy with the number of attempts shown. Earlier records with a known vocabulary card are matched to the first lesson that teaches it. Daily practice reserves sentence questions for up to three accessible core lessons below 80%.

Each level ends with a 20-question exam. Pass with at least 16 correct to progress. Retakes keep your best score. Completing C2 also requires its exam. The placement test can still establish a starting level, but it cannot bypass an exam already due. Exam results are local practice indicators without official CEFR certification.

**Grammar games** offers 60 exercises covering articles, partitives, prepositions and pronouns. The daily round mixes these with lesson activities. Choose **Review mistakes** at the end of a round to repeat missed items, including revealed answers. A correction round keeps the original score and cannot award a pass. You can retry a full exam for credit.

The expressions collection includes 500 idioms, conversational turns and proverbs. See expressions.txt for additional entries. New everyday vocabulary and earlier introductions are maintained in everyday.txt. Old card IDs are retained for learners with existing review schedules.

## Placement and immersion

Choose **Level test** under Learn for 50 questions across six bands. Each includes multiple choice, dictation, recall and written grammar. Choose **Not sure** to skip. A score of 75% advances to the next band. Partial scores place you within the first band below the threshold. Placement unlocks earlier material and preserves previous access. Lesson completion still requires passing the lesson.

The 178 lessons include 7,965 translated examples. Merged workshops retain the examples from their component lessons. Some examples are automatically selected and translated, so individual glosses and level estimates may need review. See [sources](sources/README.md).
 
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

Run `python build.py` with Python 3.10+ to regenerate course.json and its file-friendly wrapper course.js. The default build is offline. Keep the sources directory, library.py, patterns.txt and meanings.txt alongside build.py. See [dataset credits](sources/README.md). It parses original lesson material from course.txt, generates numbers and verb forms and includes daily words and idioms. Each pair of lines defines a module header and semicolon-separated cards. Optional :m and :f mark gender. A slash separates accepted English answers. Card identifiers depend on module index and French text.

The learning path is assembled by curriculum.py. Edit topics.txt for thematic cards and sentence gaps, actions.txt for verb groups, situations.txt for short conversations, context.txt for sense corrections and extensions.txt for extra decks. Existing card IDs and original lesson IDs 0–15 are preserved. New lesson IDs follow generation order, so reordering the source rows requires a saved-progress migration. Four older prompts are archived but retained in course.json for historic statistics.

B-level materials live in b-path.txt, b-scenes.txt, b-meanings.txt and reflexives.txt. advanced.py joins these with sources/glosses.json and Lefff. To regenerate that intermediate glossary from sources/fr-en.zip run `python import_words.py` before `python build.py`. B-level pack allocation is approximate, based on frequency and English semantic categories. The generated glossary and conjugations have not been individually reviewed. A vocabulary count does not imply verified CEFR mastery.

Immersion content is appended by immersion.py using grammar.txt, c-topics.txt, c-scenes.txt, and the five sentence-pattern files. The vocabulary count excludes multiword entries, all non-infinitive forms found in the Lefff paradigms (even where a noun has the same spelling), and recognisable plural and feminine variants. This is an automated estimate, not a hand-verified lemma count. To regenerate sources/expanded.json run `python import_words.py --expanded`. The generated glossary and optional WordNet groupings can contain context or classification errors.

For optional pre-generated vocabulary audio, install `edge-tts` in a Python environment and run `python build.py --audio`. This sends the French course text to an external speech service and caches MP3s in audio/. Service availability and terms apply. Keep that directory with the generated files. A normal build restores browser synthesis. Idioms, conjugations, dynamic sequences and slow replay use browser synthesis.

Lucide icon data is bundled under [its license](lucide-LICENSE.txt). The Paris illustration is an original SVG.

## Checks

With Node, Playwright and Google Chrome installed, run `node test.cjs`. The isolated browser test uses a simulated microphone. Set PREVIEWS=1 to refresh [desktop](desktop.png) and [mobile](mobile.png) screenshots.

## Course updates

Edit themes in `themes.txt` and beginner sentence frames in `beginner-lines.txt` and `verb-lines.txt`. Running `python build.py` regenerates [the vocabulary audit](vocabulary-audit.md). Ranks come from exact forms in the local frequency list. Topic fit and prerequisites determine placement. Unranked adverbs use stem frequency as a fallback. Supplementary vocabulary is available within lessons without increasing the mandatory round length.

The grammar additions use the local open language course as a topic checklist. Country and island usage follows the Québec language office’s [country list](https://vitrinelinguistique.oqlf.gouv.qc.ca/21941/les-noms-propres/noms-geographiques-et-gentiles/liste-de-noms-de-pays) and [island guidance](https://vitrinelinguistique.oqlf.gouv.qc.ca/23913/la-syntaxe/les-prepositions/preposition-devant-un-nom/les-prepositions-devant-un-nom-dile).

The final path is organised by `tree.py`, `themes_tree.py` and `integrate.py`. Edit `advanced-notes.txt` for the paired B2–C2 grammar examples. Regenerate the course after editing these files. The frequency audit records the initial vocabulary changes before the final regrouping.

## Integrated lessons and civic practice

Each lesson combines its original exercise banks using their saved item slots. The full lesson button runs every activity without the usual round limit. Individual activities still follow the selected session length. The level exam remains separate.

Culture notes live in `culture.js` and `culture-notes.txt`. Library includes 40 original French civic practice questions in `civic.js` covering the [five official themes](https://formation-civique.interieur.gouv.fr/examen-civique/informations-g%C3%A9n%C3%A9rales-sur-lexamen-civique/). These exercises are a study aid. For the official list, consult the [Ministry of the Interior](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html).

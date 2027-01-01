<p align="center">
  <img src="paris.svg" width="360" alt="">
</p>

<h1 align="center">Parlons</h1>

<p align="center">
  Learn French in your browser, from A1 to C2.<br><br>
  <a href="#getting-started">Getting started</a> ·
  <a href="#practice">Practice</a> ·
  <a href="#working-on-parlons">Development</a> ·
  <a href="#answer-checking">Answer checking</a>
</p>

## Getting started

Install [Node.js](https://nodejs.org/) 20 or later, then run

```sh
npm ci
npm run dev
```

Open [localhost:4173](http://localhost:4173). Start at the first lesson or take
the placement test if you're coming back to French.

Parlons saves your progress in this browser. Before you switch devices or
clear your browser data, export a backup from **Settings**. You can restore
it there too.

### Add Parlons to your phone

Open the hosted HTTPS site on your phone. On iPhone, open Safari’s share menu,
choose **Add to Home Screen**, and enable **Open as Web App** if offered. On
Android, open Chrome’s menu and choose **Install** from its install or
home-screen options.

Launch Parlons from its icon to open the course without the browser’s address
bar. Once the course has cached during an online visit, it can also open and
run local practice offline. Linked videos and optional AI answer checks still
need a connection.

## The course

There are 135 lessons in 46 units. Each level ends with a test.

- **Lessons** cover grammar, with diagrams, examples and pronunciation.
  Francophonie notes introduce places, customs and everyday French.
- **The library** lets you look up words, idioms, expressions, sentences
  and verb forms. Filter by lesson or confidence and practise the results.
- **Statistics** show your practice calendar, accuracy by activity, progress
  through the course and lessons worth revisiting.
- **Word and idiom of the day** give you something short to learn between sessions.

## Practice

**Start practice** mixes due reviews with your latest lesson. Pick the
**Global deck** for spaced review, **Start session** for one lesson, or build a
**Custom lesson** from any of your unlocked material.

| Activity | What you do |
| --- | --- |
| Read it | Translate French into English. |
| Hear it | Listen and type what you hear. |
| Write it | Translate into French. |
| Say it | Record yourself and compare your pronunciation. |
| Multichoice | Choose a translation in either language. Press 1–4 to answer. |
| ConjiTable | Complete a verb table in French, then in English. |
| Unscramble | Put the words back in order. |
| Masculine or feminine? | Choose the noun's gender. |

In **Say it**, press Space or Enter to compare, then again for *Got it*.
Settings include session length, daily practice, the review limit, accent
keys and whether example sentences appear in lessons.

Speech uses the voices available to your browser. Recording needs microphone
permission. Linked videos need an internet connection.

## Working on Parlons

| Command | Purpose |
| --- | --- |
| `npm run build` | Generate the static site in `dist/`. |
| `npm start` | Serve the last build locally. |
| `npm test` | Build and run course, grading and browser checks. |

The browser checks use Playwright and Chrome. Rebuild after editing the
[course files](data/course/README.md). The React entry point is
[src/main.jsx](src/main.jsx). Practice rules live in [src/engine](src/engine).

## Answer checking

Parlons checks answers locally first. For example, *Nous sommes les propriétaires*
can mean “We're the owners” or “We're the landlords”. A dictionary can help
with that distinction, but it can't decide every case.

If a sentence translation is missed in practice, compare it with the course
answer and choose **My translation was valid** if it means the same thing.
This counts for that attempt only. Dictation and exams stay strict.

Open **Settings → Test a translation** to filter sentences by level, unit and lesson and check an answer in either language without changing progress. The tester reports whether the course, the local grader or the LLM accepted the answer.

### Optional LLM checks

Set `GEMINI_API_KEY` in the Vercel project’s server environment or in an ignored local `.env` for `npm run dev` (Node 20.12+). Redeploy after changing the key. Static builds still grade locally.

Enable **Settings → Translation checks** to send unresolved typed sentences and answers to the external LLM. This defaults to on only on localhost. Export up to 1,000 distinct decisions and explanations from this browser separately from progress.

Each server process allows one new call per IP every four seconds and 400 per UTC day across clients (`GEMINI_DAILY_LIMIT`). Shared networks share a cooldown. Instances and restarts have separate counters. Set provider quotas for a hard spending limit.

[WordNet and WOLF credits](data/lexicon/README.md).

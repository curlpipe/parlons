# Parlons course data

These four JSON files are the source for both the online and offline app.

- `courses.json` defines lesson order, notes, culture, vocabulary packs, sentence IDs and conjugation assignments. The first lesson of each unit supplies its `unitTitle`.
- `vocabulary.json` defines words and their meanings. Keep IDs stable and use a separate ID for each distinct sense.
- `sentences.json` defines sentences, expressions and idioms. The `english` string is the primary answer. Add reviewed translations for that specific card to the optional `acceptedEnglish` array.
- `conjugations.json` supplies verb forms. Keep each verb spelling consistent with its vocabulary entry.

Use the optional `context` string on a vocabulary or sentence card for a specific use, setting, or register. For example, use “Paying in cash” for `pièce` meaning “coin” and “Theatre and performance” for `pièce` meaning “play”. Word type and gender have their own fields. Leave off the label when the card can be used in many unrelated situations.

Put the words learners need for a lesson in `vocabulary`. Add related enrichment under `optionalVocabulary` with its own pack title and vocabulary IDs. Optional packs are available for practice and review. Core packs supply required vocabulary for lesson completion, daily lesson practice, placement and exams. Keep assigned conjugation verbs and words learners already need for core sentences in the core packs.

Keep the `slot` in `optionalPackMetadata` when editing a pack so existing deck links work. Give new packs the next unused slot. When splitting a core pack, set the new optional pack’s `theme` to the original title so the translation checker keeps the same context for its words.

Write `notes` and `culture` as Markdown strings. Use third-level headings below the built-in section headings and leave a blank line before tables and figures. In lesson notes, introduce the rule before the matching examples. Use short tables for inflection or side-by-side comparisons and lists for steps or sets of distinct choices.

Start with what the learner wants to say, then show the French pattern. Keep a grammar term when it helps the learner recognise the pattern again. Give its plain-English meaning next to a short example, such as calling **ai** the helping verb in **j’ai regardé**. Use plain wording in practice prompts and diagram labels too.

Write `[Bonjour !]` for a playable French phrase in a table or inline. For a bilingual example, place the playable phrase and the English translation in two paragraphs of a Markdown block quote:

```markdown
> [Nous parlons français au travail.]
>
> We speak French at work.
```

For a practice answer, begin the block quote with a paragraph containing `**Model answer**`, followed by the French, English and an explanation in separate quoted paragraphs. The reader can open it after attempting the prompt. The older `"bonjour" ("hello")` spelling still works for inline glosses. Use standard Markdown links for external material.

The final lesson of each unit adds a task that uses several of the unit's skills together. Give the learner a situation, a clear output and a model that shows how the target forms work together. The local FreeGrammarGuide informed the grammar reference approach, and Défi 1–5 informed the contextual tasks through C1. The C2 tasks extend that approach to source evaluation, mediation and audience adaptation.

Place original SVG illustrations in `figures/` and refer to them on a line of their own with descriptive alt text and an optional caption. For example, `![A clock shows half past six](lesson-figures/clock-and-timetable.svg "One time in two registers.")`. The build copies these assets for web and offline use.

Run `npm run dev` and refresh after editing. Use `npm test` to rebuild and validate the app. After moving cards, preview level changes with `python scripts/assign_levels.py` and apply them with `--write`.

The local authoring folder is independent. Editing copies there has no effect on the app.

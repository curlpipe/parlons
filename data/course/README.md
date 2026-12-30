# Parlons course data

These four JSON files are the source for both the online and offline app.

- `courses.json` defines lesson order, notes, culture, vocabulary packs, sentence IDs and conjugation assignments. The first lesson of each unit supplies its `unitTitle`. An optional `diagram` has a title and two examples, each ordered as label, French and English. The diagram follows the first paragraph of the notes.
- `vocabulary.json` defines words and their meanings. Keep IDs stable and use a separate ID for each distinct sense.
- `sentences.json` defines sentences, expressions and idioms. The `english` string is the primary answer. Add reviewed translations for that specific card to the optional `acceptedEnglish` array.
- `conjugations.json` supplies verb forms. Keep each verb spelling consistent with its vocabulary entry.

Run `npm run dev` and refresh after editing. Use `npm test` to rebuild and validate the app. After moving cards, preview level changes with `python scripts/assign_levels.py` and apply them with `--write`.

The local authoring folder is independent. Editing copies there has no effect on the app.

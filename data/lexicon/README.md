# Parlons lexical data

This directory contains a modified, filtered alignment of two dictionaries.
The generated file is distributed separately from the application code under
[CeCILL-C](CeCILL-C.html), with the [Princeton notice](WordNet.txt) retained.

* [Princeton WordNet 3.0](https://wordnet.princeton.edu/) supplies English synonyms and sense ordering. Copyright 2006 Princeton University. See WordNet.txt.
* [WOLF, Wordnet Libre du Français](https://github.com/omwn/omw-data/tree/main/wns/fra), Benoît Sagot and Darja Fišer, via Open Multilingual Wordnet, supplies French lemmas. See CeCILL-C.html.

To regenerate from the repository root, create .test-output and unpack
[WordNet 3.0](https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip)
there. Copy the wordnet subdirectory to .test-output/dict or use the original
[Princeton database](https://wordnetcode.princeton.edu/3.0/WNdb-3.0.tar.gz)
for dict/data.*. Save [the French alignment](https://raw.githubusercontent.com/omwn/omw-data/main/wns/fra/wn-data-fra.tab)
as .test-output/fra.tab. Run node scripts/lexicon.cjs and review the diff.
No download is needed to build or use the app.

senses.json contains directional edges. Each line gives the target language
(0 English or 2 French), part of speech or article gender pair, source lemma,
reference lemma and alternative. The course vocabulary constrains the anchors.
The file contains no example answers or learner data.

Rows tagged **p** pair an English verb with a separable phrasal verb in the same WordNet sense. Underscores mark word boundaries. The grader inflects the verb and checks the object against the reference.

## Offline phrases

The English phrase groups in `src/engine/phraseDictionary.js` include adaptations
of Princeton WordNet 3.0 adverb and verb groups under the notice above. They
run alongside the WordNet/WOLF sense edges. Both the cue and the reference
must support a substitution. Keep the surrounding words unchanged.

`node scripts/phrase-dictionary.cjs` regenerates `src/engine/coursePhrases.js`
from the labelled positive examples in Round 5 and Every lesson. It skips
variants already covered by general rules. Inspect the generated diff before
shipping. A mistaken positive label can teach the app a wrong answer.
The browser uses only the compiled edits. Keys contain the translation
direction, cue and reference, so changing either text invalidates old edits.

`npm run benchmark` scores the reusable rules with imported course edits disabled.
The examples guide development, so this is a regression measure, not a blind test.
Keep transfer checks in `tests/phrase-transfer.cjs` out of the import.

// Build a small phrase table from aligned course text. No inference from
// shared one-word glosses or similarity. Keep only substitutions evidenced
// on BOTH sides of each card. Never modify the source records.
const clean = (s) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[‘’]/g, "'")
    .replace(/[.,!?…«»“”"]/g, '')
    .replace(/[\s-]+/g, ' ')
    .trim()
const starts = (text, term) => text === term || text.startsWith(term + ' ')
const includes = (text, term) => (' ' + text + ' ').includes(' ' + term + ' ')

// Reviewed boundaries for expressions that can stand alone or introduce
// another clause. French variants themselves come from the current course.
const portable = new Set([
  'in that case',
  'of course',
  'gladly',
  'all of a sudden',
  "as far as i'm concerned",
  'in other words',
  "you're welcome",
  'no problem',
  'thanks again',
  'see you very soon',
  "that's why",
  'see you later',
])
const phrases = [
  ['en fait', 'in fact', 'actually'],
  ['au fait', 'by the way', 'incidentally'],
  ['en ce moment', 'at the moment', 'right now', 'currently'],
  ['entre temps', 'in the meantime', 'meanwhile'],
  ['à mon avis', 'in my opinion', 'in my view', 'as i see it'],
  ['à ta place', 'if i were you', 'in your shoes', 'in your position'],
  ['au début', 'at first', 'in the beginning'],
  ['dès que', 'as soon as', 'the moment'],
  ['tout à coup', 'suddenly', 'all of a sudden'],
  ['tout compte fait', 'all things considered', 'on balance'],
  ['par exemple', 'for example', 'for instance'],
  ['en revanche', 'on the other hand', 'by contrast'],
  ['pour le moment', 'for now', 'for the time being'],
  ['pourtant', 'yet', 'however', 'nevertheless'],
  ['par conséquent', 'therefore', 'consequently', 'as a result'],
  ['autrement dit', 'in other words', 'to put it another way'],
  ['en règle générale', 'generally speaking', 'as a general rule'],
  ['à vrai dire', 'to tell the truth', 'to be honest'],
  ['selon moi', 'in my opinion', 'in my view'],
  ['bien que', 'although', 'even though'],
  ['malgré', 'despite', 'in spite of'],
  ['en tout cas', 'in any case', 'at any rate'],
  ['à première vue', 'at first sight', 'at first glance'],
  ['en résumé', 'in summary', 'to sum up'],
  ['à présent', 'now', 'at present'],
  ['sans aucun doute', 'without a doubt', 'undoubtedly'],
  ['en d’autres termes', 'in other words', 'to put it another way'],
  ['en réalité', 'in reality', 'in fact'],
  ['jusqu’à présent', 'so far', 'up to now'],
]
// Each entry is anchored to a specific French sense and a matching English
// phrase. No transitive closure across different senses.
const terms = [
  ['royaume uni', 'uk', 'united kingdom'],
  ['cabinet médical', "doctor's surgery", "doctor's office"],
  ['tout près', 'very close', 'very nearby', 'very near', 'very close by'],
  ['la veille', 'the day before', 'the previous day'],
  ['en quelques heures', 'in a matter of hours', 'within a few hours', 'in a few hours'],
  ['en quelques minutes', 'in a matter of minutes', 'within a few minutes', 'in a few minutes'],
  ['vérifié', 'check', 'verify'],
  ['citer', 'citing', 'crediting'],
  ["s'ensuivirent", 'followed', 'ensued'],
  ['calmer le jeu', 'ease the tension', 'defuse the tension'],
  ['néanmoins', 'nevertheless', 'nonetheless'],
  ['dès maintenant', 'from now on', 'starting now'],
  ['au cours de', 'during', 'over the course of'],
  ['dernièrement', 'recently', 'lately'],
  ['en même temps', 'at the same time', 'simultaneously'],
  ['surtout', 'especially', 'particularly'],
  ['à nouveau', 'again', 'once again'],
  ['en réalité', 'in fact', 'in reality'],
  ['immense', 'huge', 'enormous', 'immense'],
  ['vraiment', 'really', 'truly'],
  ['essentiel', 'essential', 'crucial'],
  ['indispensable', 'essential', 'indispensable'],
  ['souvent', 'often', 'frequently'],
  ['rarement', 'rarely', 'seldom'],
  ['heureusement', 'fortunately', 'luckily'],
  ['malheureusement', 'unfortunately', 'sadly'],
  ['à cause de', 'because of', 'due to'],
  ['un peu', 'a little', 'a bit'],
  ['en particulier', 'in particular', 'particularly'],
  ['tout le monde', 'everyone', 'everybody'],
  ['quelqu’un', 'someone', 'somebody'],
  ['jusqu’à maintenant', 'until now', 'up to now'],

  ['tout de suite', 'right away', 'immediately', 'straight away'],
  ['en ce moment', 'at the moment', 'right now'],
  ['chaque jour', 'every day', 'each day'],
  ['tous les jours', 'every day', 'each day'],
  ['en avance', 'early', 'ahead of time'],
  ['à peu près', 'approximately', 'roughly', 'about'],
  ['au moins', 'at least', 'at a minimum'],
  ['de temps en temps', 'from time to time', 'occasionally', 'now and then'],
  ['parfois', 'sometimes', 'occasionally'],
  ['immédiatement', 'immediately', 'right away'],
  ['presque', 'almost', 'nearly'],
  ['quelquefois', 'sometimes', 'occasionally'],
  ['actuellement', 'currently', 'at present'],
  ['fatigué', 'tired', 'weary'],
  ['fatiguée', 'tired', 'weary'],
  ['important', 'important', 'significant'],
  ['difficile', 'difficult', 'hard'],
  ['facile', 'easy', 'straightforward'],
  ['rapide', 'fast', 'quick'],
  ['cher', 'expensive', 'costly'],
  ['chère', 'expensive', 'costly'],
  ['nécessaire', 'necessary', 'needed'],
  ['bien sûr', 'of course', 'certainly'],
  ['beaucoup de', 'a lot of', 'lots of'],
  ['parce que', 'because', 'due to the fact that'],
  ['au lieu de', 'instead of', 'rather than'],
  ['malgré', 'in spite of', 'despite'],
  ['sans doute', 'probably', 'most likely'],
  ['environ', 'about', 'approximately', 'roughly'],
  ['pour le moment', 'for now', 'for the time being'],
  ['merci beaucoup', 'thank you very much', 'thanks a lot', 'many thanks'],
  ['pas du tout', 'not at all', 'not in the least'],
  ['par exemple', 'for instance', 'for example'],
]
module.exports = function compile(cards) {
  const corpus = Object.entries(cards)
    .filter(([, c]) => c.kind === 'phrase' && c.type !== 'idiom' && !c.context)
    .map(([id, c]) => ({ id, fr: clean(c.fr), en: clean(c.en[0]), type: c.type }))
  const aligned = new Map()
  for (const { fr, en, type } of corpus)
    if (type === 'expression' && portable.has(en)) {
      if (!aligned.has(en)) aligned.set(en, new Set())
      aligned.get(en).add(fr)
    }
  // Reuse a shorter bilingual example as a prefix only across an explicit
  // clause boundary and only after matching the complete opening phrase.
  // A second source of evidence: two distinct sentences must align a
  // complete short introductory clause with the same translated clause.
  const openings = new Map()
  for (const { id, type } of corpus) {
    if (type !== 'sentence') continue
    const card = cards[id]
    const left = card.fr.split(/,\s+/),
      right = card.en[0].split(/,\s+/)
    if (left.length !== 2 || right.length !== 2) continue
    const fr = clean(left[0]),
      en = clean(right[0])
    if (!portable.has(en) || !fr.includes(' ')) continue
    if (!openings.has(fr)) openings.set(fr, new Map())
    openings.get(fr).set(clean(left[1]), en)
  }
  for (const [fr, examples] of openings) {
    const meanings = new Set(examples.values())
    if (examples.size < 2 || meanings.size !== 1) continue
    const [en] = meanings
    if (aligned.has(en)) aligned.get(en).add(fr)
  }
  const rules = [],
    index = {}
  function attach(id, m, initial, terms) {
    const rule = JSON.stringify([m, initial, ...terms])
    let slot = rules.indexOf(rule)
    if (slot < 0) slot = rules.push(rule) - 1
    ;(index[id] ??= []).push(slot)
  }
  const vocabulary = terms.map((r) => r.map(clean))
  const heads = phrases.map((r) => r.map(clean))
  for (const { id, fr, en } of corpus) {
    for (const [meaning, set] of aligned) {
      if (set.size > 1 && starts(en, meaning) && [...set].some((a) => starts(fr, a)))
        attach(id, 2, true, [...set])
    }
    for (const [anchor, ...options] of heads) {
      if (starts(fr, anchor) && options.some((a) => starts(en, a))) attach(id, 0, true, options)
    }
    for (const [anchor, ...options] of vocabulary) {
      if (includes(fr, anchor) && options.some((a) => includes(en, a))) attach(id, 0, false, options)
    }
  }
  return { patterns: rules.map((r) => JSON.parse(r)), index }
}

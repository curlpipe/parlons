// Offline maintenance only. See data/lexicon/README.md for sources and licences.
const fs = require('node:fs')
const read = (p) => fs.readFileSync(p, 'utf8')
const cards = Object.values(require('./course.cjs')(read).cards)
const clean = (s) => s.toLowerCase().replaceAll('œ', 'oe').replaceAll('_', ' ')
const words = (lang) =>
  new Set(cards.flatMap((c) => clean(lang === 'fr' ? c.fr : c.en.join(' ')).match(/\p{L}+/gu) || []))
const fr = words('fr'),
  en = words('en')
const index = new Map()
for (const line of read('.test-output/fra.tab').split(/\r?\n/)) {
  const [id, type, lemma] = line.split('\t')
  if (type !== 'fra:lemma' || !lemma) continue
  const word = clean(lemma)
  if (!fr.has(word) || word.length < 3) continue
  if (!index.has(id)) index.set(id, new Set())
  index.get(id).add(word)
}
// Only separable transitive particles with compatible object placement.
// WordNet also groups syntactically incompatible forms (invite / ask for).
const particles = new Set(
  'call_off pick_out clear_up set_off leave_out set_up cut_off put_off figure_out try_out check_over fit_out speed_up air_out back_up'.split(
    ' ',
  ),
)
const rows = []
const evidence = new Map()
for (const c of cards) {
  if (c.kind !== 'word') continue
  for (const e of c.en) {
    const key = clean(c.fr) + '/' + clean(e)
    evidence.set(key, [c.type, c.gender])
  }
}
const phrasal = new Set()
const primary = new Map()
for (const pos of ['noun', 'verb', 'adj']) {
  for (const line of read('.test-output/wordnet/index.' + pos).split(/\r?\n/)) {
    if (!/^[a-z]/.test(line)) continue
    const fields = line.split(' ')
    primary.set(pos + fields[0], fields[6 + Number(fields[3])])
  }
  for (const line of read('.test-output/dict/data.' + pos).split(/\r?\n/)) {
    if (!/^\d/.test(line)) continue
    const [id, , tag, count, ...rest] = line.split(' ')
    const french = index.get(id + '-' + (tag === 's' ? 'a' : tag))

    const english = new Set(),
      phrases = []
    for (let i = 0; i < parseInt(count, 16); i++) {
      const word = rest[i * 2]
      if (particles.has(word)) phrases.push(word)
      if (/^[a-z]{3,}$/.test(word)) {
        english.add(word)
      }
    }
    if (french && pos === 'verb')
      for (const anchor of french)
        for (const base of english) {
          if (evidence.get(anchor + '/' + base)?.[0] !== 'verb' || primary.get(pos + base) !== id)
            continue
          for (const phrase of phrases)
            if (primary.get(pos + phrase) === id) phrasal.add([0, 'p', anchor, base, phrase].join(' '))
        }
    if (!french || !english.size || english.size + french.size < 3) continue
    rows.push([id, pos, [...french], [...english]])
  }
}
// Require a second attestation of the reference pair in the teaching lexicon.
// Keep only direct edges. No transitive equivalence across different senses.
const pairs = new Set(phrasal)
// French terms that also belong to a different, independently attested
// English sense of the same noun are ambiguous in the reverse direction.
const conflicts = new Set()
for (const [id, pos, f, e] of rows)
  for (const a of f)
    for (const b of e) {
      if (primary.get(pos + b) !== id && evidence.has(a + '/' + b)) conflicts.add(a + '/' + b)
    }
for (const [id, pos, f, e] of rows) {
  const attested = (a, b) => evidence.get(a + '/' + b)?.[0] === pos
  for (const a of f)
    for (const b of e) {
      if (
        !attested(a, b) &&
        !(primary.get(pos + b) === id && e.some((w) => primary.get(pos + w) === id && attested(a, w)))
      )
        continue
      if (attested(a, b))
        for (const alt of e) {
          if (alt === b || primary.get(pos + b) !== id || primary.get(pos + alt) !== id) continue
          if (!en.has(alt) && f.length < 2) continue
          pairs.add([0, pos[0], a, b, alt].join(' '))
          if (en.has(alt)) pairs.add([0, pos[0], a, alt, b].join(' '))
        }
      for (const alt of f) {
        if (
          alt === a ||
          primary.get(pos + b) !== id ||
          (conflicts.has(a + '/' + b) && !attested(a, b)) ||
          (conflicts.has(alt + '/' + b) && !attested(alt, b))
        )
          continue
        if (
          conflicts.has(a + '/' + b) &&
          conflicts.has(alt + '/' + b) &&
          e.filter((w) => primary.get(pos + w) === id).length < 2
        )
          continue
        if (!e.some((w) => primary.get(pos + w) === id && attested(alt, w))) continue
        if (pos === 'noun') {
          const gender = (w) => e.map((t) => evidence.get(w + '/' + t)?.[1]).find(Boolean)
          const g = gender(a),
            h = gender(alt)
          if (!g || !h) continue
          if (g !== h || /^[aeiouéèêâîôû]/.test(a) !== /^[aeiouéèêâîôû]/.test(alt)) {
            pairs.add([2, g + h, b, a, alt].join(' '))
            continue
          }
        }
        pairs.add([2, pos[0], b, a, alt].join(' '))
      }
    }
}
fs.writeFileSync('data/lexicon/senses.json', JSON.stringify([...pairs].sort(), null, 1) + '\n')
console.log(pairs.size)

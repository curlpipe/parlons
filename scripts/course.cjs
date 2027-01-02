const files = Object.fromEntries(
  ['courses', 'vocabulary', 'sentences', 'conjugations'].map((name) => [
    name,
    'data/course/' + name + '.json',
  ]),
)

// One build-time projection for both the HTTP and offline apps.
module.exports = function buildCourse(read) {
  const load = (name) => JSON.parse(read(files[name]))
  const courses = load('courses'),
    units = [],
    modules = {},
    cards = {},
    idioms = [],
    idiomBands = [],
    idiomKeys = []
  const verbs = Object.create(null),
    bands = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const optionalPackSlots = new Set()
  const groups = { noun: 'Nouns', verb: 'Verbs', adj: 'Adjectives', adv: 'Adverbs' }
  for (const row of load('conjugations')) {
    if (verbs[row.verb]) throw Error('Duplicate verb ' + row.verb)
    verbs[row.verb] = row
  }
  for (const kind of ['vocabulary', 'sentences']) {
    const word = kind === 'vocabulary'
    for (const row of load(kind)) {
      const key = (word ? 'v' : 's') + row.id
      if (cards[key] || !Number.isSafeInteger(row.id)) throw Error('Invalid or duplicate ID ' + key)
      const { french: fr, english, type, gender, plural, context, explanation, level } = row
      cards[key] = {
        fr,
        en: word ? english : [english, ...(row.acceptedEnglish || [])],
        type,
        gender,
        plural,
        context,
        explanation,
        group: groups[type] || 'Other',
        kind: word ? 'word' : 'phrase',
        level,
      }
    }
  }
  function linked(keys, label) {
    return [...new Set(keys)].filter((key) => {
      if (cards[key]) return true
      console.warn(label + ': skipping missing card ' + key)
      return false
    })
  }
  for (const [band, name] of bands.entries()) {
    let unit
    for (const row of courses[name] ?? []) {
      const parts = /^(\d+)\.(\d+):\s*(.*)/.exec(row.name)
      if (!parts) throw Error('Expected unit.lesson: title in ' + row.name)
      const [, number, lesson, title] = parts
      const id = (Number(number) - 1) * 100 + Number(lesson) - 1
      if (modules[id] || +lesson < 1 || +lesson > 100) throw Error('Invalid lesson ' + row.name)
      if (unit?.number !== number) {
        unit = {
          id,
          number,
          level: band + 1,
          title: 'Unit ' + number + ' · ' + (row.unitTitle || title),
          core: [],
          extra: [],
        }
        units.push(unit)
      }
      unit.core.push(id)
      const optionalPacks = Object.keys(row.optionalVocabulary || {})
      for (const [title, { slot, theme }] of Object.entries(row.optionalPackMetadata ?? {})) {
        if (
          !optionalPacks.includes(title) ||
          !Number.isSafeInteger(slot) ||
          slot < 0 ||
          optionalPackSlots.has(slot)
        )
          throw Error(row.name + ': invalid optional pack slot for ' + title)
        if (theme != null && !Object.hasOwn(row.vocabulary, theme))
          throw Error(row.name + ': unknown optional pack theme ' + theme)
        optionalPackSlots.add(slot)
      }
      const requiredWords = new Set(Object.values(row.vocabulary).flat())
      if (optionalPacks.some((theme) => Object.hasOwn(row.vocabulary, theme)))
        throw Error(row.name + ': repeated vocabulary pack title')
      const additionalWords = Object.values(row.optionalVocabulary ?? {}).flat()
      if (
        additionalWords.some((id) => requiredWords.has(id)) ||
        additionalWords.length !== new Set(additionalWords).size
      )
        throw Error(row.name + ': repeated optional vocabulary card')
      const packs = Object.fromEntries(
        Object.entries({ ...row.vocabulary, ...row.optionalVocabulary })
          .map(([theme, ids]) => [
            theme,
            linked(
              ids.map((n) => 'v' + n),
              row.name,
            ),
          ])
          .filter(([, keys]) => keys.length),
      )
      const phrases = linked(
        row.sentences.map((n) => 's' + n),
        row.name,
      )
      const keys = [...new Set([...Object.values(packs).flat(), ...phrases])]
      for (const key of keys) {
        const card = cards[key]
        if (card.module == null) {
          card.module = id
          card.level = name
        }
      }
      const assignments = []
      for (const [tense, group] of Object.entries(row.conjugations)) {
        for (const [n, persons] of Object.entries(group)) {
          const key = 'v' + n,
            verb = cards[key]?.fr
          const forms = verbs[verb]?.[tense === 'présent' ? 'present' : tense]
          if (!forms || cards[key]?.type !== 'verb' || !requiredWords.has(+n)) {
            console.warn(row.name + ': missing conjugation ' + n + ' ' + tense)
            continue
          }
          assignments.push({ tense, key, verb, persons })
        }
      }
      modules[id] = {
        title,
        unit: unit.id,
        icon: 'BookOpen',
        type: 'lesson',
        packs,
        ...(optionalPacks.length ? { optionalPacks } : {}),
        ...(row.optionalPackMetadata ? { optionalPackMetadata: row.optionalPackMetadata } : {}),
        keys,
        phrases,
        notes: row.notes,
        culture: row.culture,
        assignments,
        verbs: [...new Set(assignments.map((x) => x.verb))],
      }
    }
  }
  if ([...optionalPackSlots].some((slot) => slot >= optionalPackSlots.size))
    throw Error('Optional pack slots must be contiguous and start at zero')
  for (const [key, card] of Object.entries(cards)) {
    if (card.type === 'idiom') {
      idioms.push([card.fr, card.en[0]])
      idiomBands.push(bands.indexOf(card.level))
      idiomKeys.push(key)
    }
  }
  const language = require('./answer-patterns.cjs')(cards)
  return { units, modules, cards, verbs, idioms, idiomBands, idiomKeys, language }
}

module.exports.files = files

module.exports.samples = (data) =>
  data.units
    .filter((unit, i, all) => !i || all[i - 1].level !== unit.level)
    .flatMap((unit) => {
      const lesson = data.modules[unit.core[0]]
      const cards = lesson.phrases.map((k) => data.cards[k]).filter((c) => c.type === 'sentence')
      if (!cards.length) return []
      const {
        fr,
        en: [answer],
        level,
      } = cards[0]
      const choices = [...new Set(cards.map((c) => c.en[0]))].slice(0, 4)
      choices.unshift(...choices.splice(unit.level % choices.length))
      return [
        {
          topic: level + ' / ' + lesson.title,
          prompt: fr,
          answer,
          choices,
          lang: 'en',
          hint: 'Choose the English meaning.',
          why: answer,
          clue: 'Read the French once more.',
        },
      ]
    })

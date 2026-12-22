function guideTable(rows) {
  const cells = (row, tag) =>
    '<tr>' +
    row
      .split('|')
      .map((cell) => '<' + tag + '>' + cell + '</' + tag + '>')
      .join('') +
    '</tr>'
  return (
    '<table><thead>' +
    cells(rows[0], 'th') +
    '</thead><tbody>' +
    rows
      .slice(1)
      .map((row) => cells(row, 'td'))
      .join('') +
    '</tbody></table>'
  )
}
const lessonNoteCache = new Map()
function guideFor(i) {
  if (lessonNoteCache.has(i)) return lessonNoteCache.get(i)
  const m = modules[i],
    u = unitOf(i)
  if (m.guide) return m.guide
  if (lessonGuides.has(i)) return lessonGuides.get(i)
  if (guideByUnit.has(i)) return guideByUnit.get(i)
  const bank = sentenceBank(i),
    full = (q) => q.prompt.replace('___', q.answer)
  const a = bank[0],
    b = bank.find((q) => q.answer !== a.answer) || bank[1]
  let rule = m.grammar,
    tip =
      'Read “' +
      full(a) +
      '” aloud. Cover “' +
      a.answer +
      '” and use the surrounding words to reconstruct the missing part.'
  let title = m.title
  if (m.type === 'verb') {
    const v = m.verbs[0],
      t = focusedTense(i)
    rule =
      'Start with ' +
      v +
      ' (' +
      verbs[v].meaning +
      '). Find the subject in the table and compare the stem with the infinitive. Then try the same subject with ' +
      (m.verbs[1] || v) +
      '.'
    tip =
      'For ' +
      v +
      ', compare ' +
      withSubject('je', form(v, t, 0), t) +
      ' with ' +
      withSubject('nous', form(v, t, 3), t) +
      '. Check both the stem and the ending before changing the subject.'
  } else if (m.type === 'extension') {
    const words = studyKeys(i).map((k) => cards[k]),
      noun = words.find((c) => c.gender && !c.plural),
      v = lessonVerbs(i)[0]
    if (noun) {
      const article = withArticle(noun)
      title = 'Determiners · ' + m.title
      rule =
        'When introducing ' +
        noun.fr +
        ' (' +
        noun.en[0] +
        '), choose ' +
        (noun.gender === 'f' ? 'une' : 'un') +
        ' for a single countable example. To refer back to something already identified, use ' +
        article +
        '.'
      tip = article.startsWith('l’')
        ? 'The apostrophe in ' +
          article +
          ' hides its gender. Check the ' +
          (noun.gender === 'f' ? 'feminine' : 'masculine') +
          ' agreement on any adjective that describes it.'
        : 'In a phrase with de, use ' +
          article.replace(/^le /, 'du ').replace(/^la /, 'de la ') +
          '. With à, use ' +
          article.replace(/^le /, 'au ').replace(/^la /, 'à la ') +
          '.'
    } else if (v && verbs[v].persons.includes(2)) {
      title = 'Verb forms · ' + v
      rule =
        'For ' +
        v +
        ' (' +
        verbs[v].meaning +
        '), the past participle is ' +
        verbs[v].pp +
        '. Form a completed action with ' +
        verbs[v].aux +
        ' as the auxiliary.'
      tip =
        'Compare ' +
        withSubject('il', form(v, 'Présent', 2), 'Présent') +
        ' and ' +
        withSubject('il', form(v, 'Passé composé', 2), 'Passé composé') +
        '. The auxiliary carries the change of person.'
    } else if (words.some((c) => c.group === 'Adverbs')) {
      title = 'Adverb position · ' + m.title
      rule =
        'An adverb like ' +
        words[0].fr +
        ' modifies an action, a description or a whole statement. It keeps the same spelling even when the subject becomes plural.'
      tip =
        'Find the word modified by “' +
        a.answer +
        '” in the first example. A modifier of an adjective normally comes before it. A comment on the whole sentence can stand apart with a comma.'
    } else {
      title = 'Agreement · ' + m.title
      rule =
        'Check the gender and number of the noun described by ' +
        words[0].fr +
        '. An adjective can agree across a verb such as être or sembler, even when the noun is several words away.'
      tip =
        'In “' +
        full(a) +
        '”, identify the noun or pronoun first. Read the ending of “' +
        a.answer +
        '” on the page as well as listening. A plural s is often silent.'
    }
  }
  const guide = [title, rule, full(a), a.english, full(b), b.english, tip]
  lessonNoteCache.set(i, guide)
  return guide
}

// The authoring format only allows inline emphasis. Escape text before rendering it.
function lessonExplanation(note, example) {
  if (!note) return ''
  const [title, rule, fr, en, other, translation, tip] = note.map(escapeText)
  const rich = (text) => text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  return `<section class="clinic"><h3>${title}</h3><p>${rich(rule)}</p>
  ${example(fr, en)}${example(other, translation)}
  <div class="marginNote"><b>What to watch for</b><p>${rich(tip)}</p></div></section>`
}
// Store only exceptions so older saves and newly added lessons start open.
function rememberGuide(id, open) {
  const collapsed = new Set(db.collapsedGuides)
  if (collapsed.has(id) === !open) return
  if (open) collapsed.delete(id)
  else collapsed.add(id)
  db.collapsedGuides = [...collapsed]
  save()
}
function workedGuide(i) {
  const u = unitOf(i),
    m = modules[i]
  const [title, rule, a, enA, b, enB, note] = guideFor(i)
  const pairExample = (fr, en) =>
    `<div class="example">${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', 'speak(this.nextElementSibling.firstElementChild.textContent)', 'sound')}<div><b lang="fr">${fr}</b><small>${en}</small></div></div>`
  let rows = guideByUnit.has(i) && !m.guide && !lessonGuides.has(i) && patterns[i]
  if (m.type === 'verb') {
    const v = m.verbs[0],
      t = focusedTense(i)
    rows = [
      'Subject|' + v + '|' + t,
      ...verbs[v].persons.map(
        (p) => subjects[p] + '|' + form(v, t, p) + '|' + withSubject(subjects[p], form(v, t, p), t),
      ),
    ]
  }
  // Place the rule beside its own example. Avoid repeating an identical sentence.
  const explanation =
    !isDrill(i) && m.type !== 'verb' && m.grammar && m.grammar !== rule
      ? '<p>' + escapeText(m.grammar) + '</p>'
      : ''
  const [reason, fr, en, check] = u.reasoning || []
  const reasoning =
    reason && m.type !== 'verb'
      ? '<p>' +
        escapeText(reason) +
        '</p>' +
        pairExample(escapeText(fr), escapeText(en)) +
        '<p>' +
        escapeText(check) +
        '</p>'
      : ''
  return `<details class="guide" ${db.collapsedGuides?.includes(i) ? '' : 'open'} ontoggle="rememberGuide(${i},this.open)"><summary>Grammar guide · ${levels[u.level - 1]}</summary>
 <h2>${title}</h2>
 <p>${rule}</p>
 ${rows ? guideTable(rows) : ''}
 ${pairExample(a, enA)}${pairExample(b, enB)}
 <p>${note}</p>
 ${explanation}
 ${m.sample && ![a, b].includes(cards[m.sample].fr) ? example(m.sample) : ''}
 ${reasoning}
 ${lessonExplanation(m.clinic, pairExample)}
 ${nounGuide(i)}
 ${conjugationGuide(i)}
 ${gameGuide(i, pairExample)}
 </details>`
}

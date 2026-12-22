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
    tip = m.clinic?.[6] || m.grammar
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
      '.'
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
// Draw on the same bilingual examples shown above the lesson activities.
function lessonExamples(i) {
  if (!path.includes(i) || isDrill(i)) return []
  const m = modules[i],
    culture = lessonCulture(i),
    guide = guideFor(i)
  const seen = new Set(sentenceBank(i).map((q) => norm(q.prompt.replace('___', q.answer))))
  const pairs = [[culture.fr, culture.en], ...(m.cultureExamples || [])]
  for (const row of [guide, m.clinic]) if (row) pairs.push(row.slice(2, 4), row.slice(4, 6))
  const u = unitOf(i)
  if (i === u.source && u.reasoning) pairs.push(u.reasoning.slice(1, 3))
  return pairs.filter(([fr, en]) => {
    if (!fr || !en || !fr.includes(' ') || seen.has(norm(fr))) return false
    seen.add(norm(fr))
    return true
  })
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
    reason && i === u.source && m.type !== 'verb'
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
 ${note === m.clinic?.[6] || note === rule ? '' : '<p>' + note + '</p>'}
 ${explanation}
 ${m.sample && ![a, b].includes(cards[m.sample].fr) ? example(m.sample) : ''}
 ${reasoning}
 ${lessonExplanation(m.clinic, pairExample)}
 ${(m.importGrammar || []).map((row) => lessonExplanation(row, pairExample)).join('')}
 ${[37].includes(i) ? nounGuide(i) : ''}
 ${conjugationGuide(i)}
 ${gameGuide(i, pairExample)}
 </details>`
}

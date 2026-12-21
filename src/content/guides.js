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
  const verb = m.type === 'verb',
    tense = focusedTense(i)
  const focus = ''
  const conjugations = m.verbs
    .map(
      (v) =>
        '<details><summary>' +
        v +
        ' · ' +
        verbs[v].meaning +
        '</summary><b>' +
        tense +
        '</b>' +
        forms(v, tense) +
        '</details>',
    )
    .join('')
  return `<article class="guide"><small>${levels[u.level - 1]} &nbsp; / &nbsp; GRAMMAR GUIDE</small>
 <h2>${verb ? tense + ' · ' + m.verbs[0] : title}</h2>
 ${focus ? '<p>' + focus + '</p>' : ''}${m.sample ? example(m.sample) : ''}${verb ? grammarDetail(i) : ''}
 ${verb ? '' : '<p>' + rule + '</p>'}
 ${rows ? guideTable(rows) : guideTable(['French|English', a + '|' + enA, b + '|' + enB])}
 ${i === u.source && !isDrill(i) && m.grammar ? '<details><summary>Further explanation</summary><p>' + m.grammar + '</p></details>' : ''}
 ${conjugations ? '<details class="verbList"><summary>Verb forms · ' + tense + '</summary>' + conjugations + '</details>' : ''}
 ${verb ? '<h3>' + title + '</h3><p>' + rule + '</p>' : ''}
 ${rows ? '<h3>Listen and compare</h3>' + pairExample(a, enA) + pairExample(b, enB) : button(icon('Volume2', 16) + 'Listen to both examples', 'listenGuide(' + i + ')', 'link')}
 <div class="marginNote"><b>Notice the difference</b><p>${note}</p></div>${prepGroups
   .filter((g) => g.lesson === i)
   .map(
     (g) =>
       '<h3>' +
       g.title.replace('Preposition Buster · ', '') +
       '</h3><p>' +
       g.rule +
       '</p>' +
       pairExample(g.questions[0].fr, g.questions[0].english),
   )
   .join('')}</article>`
}
function listenGuide(id) {
  const [, , a, , b] = guideFor(id)
  sequence([a, b], false)
}

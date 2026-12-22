// Mirror the verb selection in bankPlan. Attached banks may test another tense.
function conjugationGuide(i) {
  const byTense = new Map()
  for (const bank of sourcesFor(i)) {
    if (isDrill(bank) || modules[bank].type === 'scene') continue
    const list = lessonVerbs(bank, bankKeys(bank))
    if (!list.length) continue
    const tense = focusedTense(bank)
    if (!byTense.has(tense)) byTense.set(tense, new Set())
    for (const verb of list) byTense.get(tense).add(verb)
  }
  return [...byTense]
    .map(([tense, verbsHere]) => {
      const list = [...verbsHere]
      const v = list[0],
        data = verbs[v],
        p = data.persons[0]
      const target = form(v, tense, p)
      const example = withSubject(subjects[p], target, tense)
      const compound = [
        'Passé composé',
        'Conditionnel passé',
        'Futur antérieur',
        'Plus-que-parfait',
        'Subjonctif passé',
      ].includes(tense)
      const reflex = list.find((v) => verbs[v].base !== v)
      return `<section><h3>Conjugation · ${tense}</h3>
    <p>${tenseNote(tense)}</p><p>${tenseSteps[tense]}</p>
    <div class="marginNote"><b>Work through one prompt</b>
    <p>For <strong>${subjects[p]} + ${v}</strong> (${data.meaning}), find the ${subjects[p]} row.
    ${compound ? 'Start with ' + data.aux + ' in the required form and add the participle ' + data.pp + '.' : ''}
    Read the whole group aloud, <strong lang="fr">${example}</strong>. For the verb alone, enter <strong lang="fr">${target}</strong>.</p></div>
    ${reflex ? `<p>In <strong>${reflex}</strong> the pronoun changes with the subject. In subject order use me, te, se, nous, vous, se. Before a vowel sound me, te and se shorten to m’, t’ and s’. ${tense === 'Futur proche' ? 'Put it immediately before the infinitive.' : 'Put it before the conjugated verb, including the auxiliary in compound forms.'} Compare ${formsText(reflex, tense)}.</p>` : ''}
    ${tenses[tense] >= 11 ? '<p>In the past-tense game, choose the auxiliary first. For the base participle, enter the uninflected form. In a sentence with être and a verb of movement such as arriver, add e for a feminine subject and s for a plural one. Elles sont arrivées has both. With avoir a following object leaves the participle unchanged. For reflexives check whether the pronoun is direct, as in elles se sont vues, or indirect, as in elles se sont parlé.</p>' : ''}
    <details class="verbList"><summary>All ${list.length} verb${list.length === 1 ? '' : 's'} · ${tense}</summary>
    ${list
      .map(
        (v) => `<details><summary>${v} · ${escapeText(verbs[v].meaning)}</summary>
    ${tenses[tense] >= 11 ? '<p>Auxiliary <strong>' + verbs[v].aux + '</strong> · Base participle <strong>' + verbs[v].pp + '</strong></p>' : ''}
    ${guideTable(['Subject|Verb only|With subject', ...verbs[v].persons.map((p) => [subjects[p], form(v, tense, p), withSubject(subjects[p], form(v, tense, p), tense)].join('|'))])}</details>`,
      )
      .join('')}
    </details></section>`
    })
    .join('')
}
function formsText(v, t) {
  const people = verbs[v].persons
  return [people[0], people.at(-1)].map((p) => withSubject(subjects[p], form(v, t, p), t)).join(' and ')
}
function gameGuide(i, example) {
  const sections = []
  for (const g of lessonGrammar(i)) {
    const rows = grammarQuestions[g]
    sections.push(
      '<h3>' +
        grammarSets[g][0] +
        '</h3><p>' +
        gameSteps[g] +
        '</p>' +
        rows
          .filter((q, n) => rows.findIndex((r) => r.answers[0] === q.answers[0]) === n)
          .map((q) => example(q.fr, q.english) + '<p>' + q.explain + '</p>')
          .join(''),
    )
  }
  const review = i === reviewLesson(pathLevel(i))
  for (const g of prepGroups) {
    if (g.lesson !== i && !(review && pathLevel(g.lesson) <= pathLevel(i))) continue
    const examples = g.questions.filter(
      (q, n, a) => a.findIndex((x) => x.answers[0] === q.answers[0]) === n,
    )
    sections.push(
      '<h3>' +
        g.title.replace('Preposition Buster · ', '') +
        '</h3><p>' +
        g.rule +
        '</p>' +
        examples
          .map(
            (q) =>
              example(q.fr, q.english) +
              (q.explain && q.explain !== g.rule ? '<p>' + q.explain + '</p>' : ''),
          )
          .join(''),
    )
  }
  return sections.join('')
}
function nounGuide(i) {
  const examples = new Map()
  for (const k of studyKeys(i)) {
    const c = cards[k]
    if (!c.gender) continue
    const phrase = withArticle(c),
      article = phrase.slice(0, -c.fr.length).trim()
    if (!examples.has(article))
      examples.set(
        article,
        [
          phrase,
          c.plural ? 'plural' : c.gender === 'm' ? 'masculine' : 'feminine',
          lessonCard(k, i).en[0],
        ].join('|'),
      )
  }
  if (!examples.size) return ''
  return (
    '<h3>Choosing the article</h3><p>Learn a noun with its gender even when the deck shows only the bare word. Check for a plural first. Les works for either gender. In the singular, look at the first sound. Before a vowel or silent h, le and la both become l’. An aspirated h blocks this change, as in le héros. Otherwise use le for masculine and la for feminine.</p>' +
    guideTable(['In French|Clue|Meaning', ...examples.values()]) +
    '<p>Cover the first column and supply the article aloud. If the answer begins with l’, use the gender label to recover un or une when introducing one countable item.</p>'
  )
}

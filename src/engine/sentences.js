function sentenceBank(i) {
  return modules[i].examples.map(([prompt, answer, hint, ref, author]) => ({
    prompt,
    answer,
    hint,
    ref,
    author,
    english: course.english[prompt.replace('___', answer)],
  }))
}
const attribution = (q) =>
  q.ref
    ? `<small class="credit">Adapted from <a href="https://tatoeba.org/en/sentences/show/${q.ref}" target="_blank" rel="noopener">Tatoeba #${q.ref}</a> · ${q.author.replace(/[^a-z0-9_.-]/gi, '') || 'contributor'} · <a href="https://creativecommons.org/licenses/by/2.0/fr/" target="_blank" rel="noopener">CC BY 2.0 FR</a></small>`
    : ''
function sentenceQuestions(i, n = limit(), game = 'gap') {
  const bank = sentenceBank(i)
  const ordered = priority(bank, (item) => 'gap:' + i + ':' + item.prompt)
  return ordered.slice(0, n).map(({ prompt, answer, hint, ref, author, english }) => {
    const fr = prompt.replace('___', answer)
    // A written form can belong to several tenses. Let the context disambiguate.
    if (ref)
      hint = hint.replace(/ · (present|future|imperfect|conditional|subjunctive|past participle)$/, '')
    if (
      norm(hint || '')
        .split(' ')
        .includes(norm(answer))
    )
      hint = ''
    if (!ref && english && !isDrill(i)) hint = english
    const tip = (hint || 'Fill the gap') + ' · ' + answer[0] + '… · ' + answer.length + ' characters'
    const item = {
      lesson: i,
      ref,
      author,
      id: 'gap:' + i + ':' + prompt,
      area: 'Sentence gaps',
      prompt,
      answers: [answer],
      fr,
      hint: tip,
      english,
    }
    if (game === 'order')
      return {
        ...item,
        area: 'Sentence builder',
        hint: 'Tap the words in order. Tap a chosen word to return it.',
        prompt: '',
        answers: [fr],
        order: true,
      }
    if (game === 'choice') {
      const others = shuffle(
        [...new Set(bank.map((b) => b.answer))].filter((a) => norm(a) !== norm(answer)),
      )
      item.choices = shuffle([answer, ...others.slice(0, 3)])
      item.hint =
        hint === answer ? 'Choose the missing expression' : hint || 'Choose the missing expression'
      item.area = 'Choose the gap'
    }
    return item
  })
}
function sentenceRun(i, game) {
  if (!requireLesson(i)) return
  run(sentenceQuestions(i, limit(), game), modules[i].title, () => lesson(i))
}
let pieces, assembled
function initOrder(q) {
  pieces = shuffle(q.fr.split(/\s+/))
  if (pieces.join(' ') === q.fr) pieces.reverse()
  assembled = []
  renderOrder()
}
function renderOrder() {
  const piece = (w, j, selected) =>
    button(
      w,
      selected
        ? 'assembled.splice(' + j + ',1);renderOrder()'
        : 'assembled.push(' + j + ');renderOrder()',
      'outline',
    )
  $('#controls').innerHTML =
    `<div class="built">${assembled.map((index, j) => piece(pieces[index], j, true)).join('')}</div>
 <div class="parts">${pieces.map((w, j) => (assembled.includes(j) ? '' : piece(w, j, false))).join('')}</div>
 ${assembled.length === pieces.length ? button('Check sentence', "submitAnswer(assembled.map(j=>pieces[j]).join(' '))") : ''}
 <div>${button('Reveal answer', 'grade(false,false)', 'link')}</div>`
}
function sentenceLinks(i) {
  return `<h2>Sentences in context</h2><div class="list">
 ${row('Fill the gap', sentenceBank(i).length + ' sentences · Type the missing words', 'PenLine', 0, `sentenceRun(${i},'gap')`)}
 ${row('Choose the gap', 'Pick the expression that fits', 'Target', 1, `sentenceRun(${i},'choice')`)}
 ${row('Sentence builder', 'Put the words back in order', 'Layers', 2, `sentenceRun(${i},'order')`)}</div>`
}
function grammarDetail(i) {
  const m = modules[i],
    u = unitOf(i)
  const notes = {
    Présent:
      'Identify the subject first. In regular -er verbs, je, tu, il and ils often sound alike. Compare the written endings -e, -es, -e and -ent.',
    'Futur proche':
      'Conjugate aller and leave the second verb in the infinitive. In je ne vais pas sortir, the negative surrounds vais.',
    'Passé composé':
      'Use the present tense of the auxiliary followed by the past participle. In elle est partie, the participle agrees with elle. In elle a pris le train, pris stays unchanged.',
    Imparfait:
      'Build on the present nous stem. Nous parlons gives je parlais. Use this tense for the background, then the passé composé for an event that interrupts it.',
    'Futur simple':
      'Add -ai, -as, -a, -ons, -ez, -ont to the future stem. After quand, French can use two futures in the same sentence.',
    'Conditionnel présent':
      'Take the future stem and add the imperfect endings. Compare je viendrai (I will come) with je viendrais (I would come).',
    'Plus-que-parfait':
      'Locate two moments in the past. The earlier event takes the imperfect auxiliary plus a past participle, as in elle avait fini avant midi.',
    'Conditionnel passé':
      'Conjugate the auxiliary in the conditional. Elle aurait accepté means she would have accepted. A condition in the past perfect can explain why she did not.',
    'Subjonctif présent':
      'A wish, judgement or doubt can trigger the subjunctive in the following clause. Compare je sais qu’il est là and je veux qu’il soit là.',
    'Futur antérieur':
      'Use the future of avoir or être. In quand il aura fini, il sortira, finishing precedes going out.',
    'Subjonctif passé':
      'The auxiliary takes the subjunctive. Compare je doute qu’il vienne with je doute qu’il soit venu. The second sentence looks back at a possible arrival.',
  }
  if (isDrill(i)) return ''
  if (m.type === 'verb') return '<p>' + notes[focusedTense(i)] + '</p>'
  if (m.sample || m.type === 'grammar' || u.level <= 2) return ''
  const example = sentenceBank(i)[0]
  return `<div class="example">${button(icon('Volume2', 16) + '<span class="sr">Listen</span>', "speak($('#illustration').textContent)", 'sound')}<div><small>In context</small><b id="illustration" lang="fr">${example.prompt.replace('___', '<mark>' + example.answer + '</mark>')}</b><small>${escapeText(example.english)}</small>${attribution(example)}</div></div>`
}

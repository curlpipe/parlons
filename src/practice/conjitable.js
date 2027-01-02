function tableAnswers(row, french, subject = '') {
  const impersonal = ['falloir', 'pleuvoir'].includes(row.verb)
  if (!french) {
    const answers = englishForm(row).answers
    if (row.person !== 'il' || impersonal) return answers
    if (subject === 'il' || subject === 'elle') {
      const expected = subject === 'il' ? 'he' : 'she'
      return answers.filter(
        (a) => a.startsWith(expected + ' ') || a.startsWith('that ' + expected + ' '),
      )
    }
    const we = englishForm({ ...row, person: 'nous' }).answers
    return subject === 'on' ? we : [...answers, ...we]
  }
  const answers = [...row.answers]
  if (!impersonal && ['il', 'ils'].includes(row.person)) {
    const plural = row.person === 'ils'
    const feminine = row.fr.replace(/\bils?\b/, plural ? 'elles' : 'elle')
    // Only infer agreement for an explicit être auxiliary.
    const forms = feminine.replace(
      /(?:^| )(est|sont|était|étaient|sera|seront|serait|seraient|soit|soient) (\p{L}+)$/u,
      (_, aux, part) => ' ' + aux + ' ' + (plural ? part.replace(/s$/, '') + 'es' : part + 'e'),
    )
    answers.push(
      row.tense.includes('passé') || row.tense.includes('parfait') || row.tense === 'futur antérieur'
        ? forms
        : feminine,
    )
    if (!plural) answers.push(row.fr.replace(/\bil\b/, 'on'))
  }
  return answers
}
function showTable(q) {
  stopSound()
  start = Date.now()
  Parlons.showConjiTable(q)
}
function gradeTableCell(row, column, value, subject, reveal) {
  const french = column === 'fr'
  const answers = tableAnswers(row, french, subject)
  const decision = !reveal && evaluateAnswer({ id: row.id, m: french ? 5 : 0, answers }, value)
  return {
    value,
    reveal,
    ok: !!decision?.ok,
    alternative: decision?.verdict === 'valid alternative',
    expected: french ? row.fr : answers[0],
    subject: french ? norm(value).match(/^(?:qu'|que )?(il|elle|on) /)?.[1] : subject,
  }
}
function finishTable(q, results) {
  locked = true
  let points = 0,
    answered = 0
  const now = Date.now()
  q.rows.forEach((row, i) => {
    const { fr, en } = results[i]
    if (!fr.reveal && !en.reveal) {
      const ok = fr.ok && en.ok
      credit({ ...q, item: { id: row.id } }, ok)
      scheduleReview(row.id, 5, ok, now)
    }
    for (const [column, { ok, reveal, ms }] of Object.entries(results[i])) {
      if (reveal) continue
      answered++
      points += Number(ok)
      track(cardId(row.id, '5:' + column), ok, now)
      db.log.push({ day: day(), lesson: q.lesson ?? q.sourceLesson, area: q.area, kind: 'verb', ok, ms })
    }
  })
  const rows = q.rows.filter((_, i) => !results[i].fr.ok || !results[i].en.ok)
  if (rows.length) missed.push({ ...queue[pos], rows, prepared: undefined })
  score += points
  save()
  if (!answered) return 'Table revealed. No score recorded.'
  const total = q.rows.length * 2
  return (
    points +
    ' / ' +
    total +
    ' answers correct' +
    (answered < total ? ' · ' + (total - answered) + ' revealed' : '')
  )
}

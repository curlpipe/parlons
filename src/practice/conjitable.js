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
function finishTable(q, results, reveal) {
  locked = true
  let correct = 0
  const now = Date.now()
  q.rows.forEach((row, i) => {
    const ok = !reveal && results[i].fr.ok && results[i].en.ok
    if (ok) correct++
    if (!reveal) {
      credit({ ...q, item: { id: row.id } }, ok)
      track(cardId(row.id, 5), ok, now)
      scheduleReview(row.id, 5, ok, now)
      db.log.push({
        day: day(),
        lesson: q.owner,
        area: q.area,
        ok,
        ms: Math.round((now - start) / q.rows.length),
      })
    }
  })
  if (correct === q.rows.length) score++
  save()
  return reveal
    ? 'Table revealed. No score recorded.'
    : correct + ' / ' + q.rows.length + ' rows correct'
}

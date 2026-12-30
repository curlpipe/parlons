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
const tableSteps = [
  ['fr', 'French', 'Fill in the French forms. Use Tab to move down the column.'],
  ['en', 'English', 'Translate each form, including the subject where applicable.'],
]
function showTable(q) {
  q.stage = 0
  q.results = q.rows.map(() => ({}))
  const f = q.form
  const rows = q.rows
    .map((r, i) => {
      const who = escapeText(
        ['pleuvoir', 'falloir'].includes(r.verb)
          ? r.person
          : { il: 'il / elle / on', ils: 'ils / elles' }[r.person] || r.person || '—',
      )
      return `<tr><th scope="row">${who}</th>${tableSteps.map(([id, label]) => `<td><input id="${id + i}" aria-label="${label} · ${who}" required spellcheck="false" disabled></td>`).join('')}</tr>`
    })
    .join('')
  view(`<div class="session"><div class="between">${button('Exit', 'back()', 'link')} <small>${pos + 1} / ${queue.length}</small></div>
 <article class="conji"><small>ConjiTable</small><h2>${escapeText(f.verb + ' · ' + tenseLabel(f.tense))}</h2>
 <p id="tableStep" aria-live="polite"></p>
 <div id="tableCue"></div><form onsubmit="checkTable();return false" autocomplete="off">
 <table><thead><tr><th>Who</th><th>French</th><th>English</th></tr></thead><tbody>${rows}</tbody></table>
 <button class="btn" id="submitColumn"></button>${accentKeys()}</form>
 ${button('Reveal table', 'checkTable(true)', 'link')}
 <div id="feedback" aria-live="polite"></div></article></div>`)
  const inputs = document.querySelectorAll('.conji input[id^=fr]')
  for (const el of inputs)
    el.onfocus = () => {
      for (const field of inputs) field.classList.toggle('lastFrench', field === el)
    }
  start = Date.now()
  activateColumn(q)
}
function activateColumn(q) {
  const [id, label, hint] = tableSteps[q.stage]
  $('#tableStep').textContent = q.stage + 1 + ' / 2 · ' + label + '. ' + hint
  $('#tableCue').innerHTML =
    id === 'en'
      ? cueList([
          ['Meaning', cards[q.form.key].en[0]],
          ['English form', englishForm(q.form).label],
        ])
      : ''
  $('#submitColumn').textContent = 'Check ' + label
  q.rows.forEach((_, i) => ($('#' + id + i).disabled = false))
  $('#' + id + '0').focus()
}
function checkTable(reveal = false) {
  if (locked) return
  const q = question()
  if (!reveal && !$('.conji form').reportValidity()) return
  const accents = $('.conji .accents')
  if (accents) accents.hidden = true
  // Freeze each submitted column. Only the final stage commits one result per form.
  do {
    const [id] = tableSteps[q.stage]
    q.rows.forEach((r, i) => {
      const el = $('#' + id + i)
      el.disabled = true
      const fr = id === 'fr'
      if (fr) q.results[i].subject = norm(el.value).match(/^(?:qu'|que )?(il|elle|on) /)?.[1]
      const answers = tableAnswers(r, fr, q.results[i].subject)
      const decision = !reveal && evaluateAnswer({ id: r.id, m: fr ? 5 : 0, answers }, el.value)
      const ok = decision?.ok || false
      q.results[i][id] = ok
      const text = ok
        ? decision.verdict === 'valid alternative'
          ? '✓ Accepted · Course answer · ' + (fr ? r.fr : answers[0])
          : '✓'
        : (reveal ? '' : '✗ ') + (fr ? r.fr : answers[0])
      if (!reveal && !ok && el.value.trim()) {
        el.insertAdjacentHTML('afterend', spellingDiff(el.value, fr ? r.fr : answers[0]))
        return
      }
      el.insertAdjacentHTML(
        'afterend',
        '<small class="' + (reveal ? '' : ok ? 'good' : 'bad') + '">' + escapeText(text) + '</small>',
      )
    })
    q.stage++
  } while (reveal && q.stage < tableSteps.length)
  if (q.stage < tableSteps.length) return activateColumn(q)
  locked = true
  const missedRows = [],
    now = Date.now()
  q.rows.forEach((r, i) => {
    const { fr, en } = q.results[i]
    const ok = !reveal && fr && en
    if (!ok) missedRows.push(r)
    if (!reveal) {
      credit({ ...q, item: { id: r.id } }, ok)
      track(cardId(r.id, 5), ok, now)
      scheduleReview(r.id, 5, ok, now)
      db.log.push({
        day: day(),
        lesson: q.owner,
        area: q.area,
        ok,
        ms: Math.round((now - start) / q.rows.length),
      })
    }
  })
  if (!missedRows.length) score++
  save()
  $('#submitColumn').hidden = true
  $('.conji .link').hidden = true

  $('#tableStep').textContent = reveal
    ? 'Table revealed. No score recorded.'
    : q.rows.length - missedRows.length + ' / ' + q.rows.length + ' rows correct'
  $('#feedback').innerHTML = button('Continue', 'pos++;showQuestion()')
  $('#feedback button').focus()
}

let activeLesson,
  missed = []
function reviewMisses() {
  const items = missed
  if (!items.length) return
  // Keep the original questions, including recordings, generated numbers and order puzzles.
  // Corrections update individual learning items but never rerun exam or daily callbacks.
  queue = items
  activeLesson = undefined
  finish = undefined
  missed = []
  score = pos = 0
  sessionTitle = 'Review mistakes'
  showQuestion()
}
function run(items, title, returnTo, complete, lessonId, restore) {
  missed = []
  activeLesson = lessonId
  queue =
    items[0]?.activity === 'review' || items[0]?.round || items[0]?.placement || items[0]?.exam != null
      ? items
      : items.slice(0, limit())
  sessionTitle = title
  back = restore || origin()
  finish = complete
  score = pos = 0
  retry = () =>
    items[0]?.exam != null
      ? startExam(items[0].exam)
      : run(
          items[0]?.round
            ? dailyItems(currentLesson())
            : items[0]?.area === 'Idioms'
              ? items
              : shuffle(items),
          title,
          returnTo,
          complete,
          lessonId,
          back,
        )
  showQuestion()
}
function withArticle(c) {
  if (!c.gender) return c.fr
  if (c.plural) return 'les ' + c.fr
  const aspirated =
    /^(héros|hasard|hâte|hauteur|hache|hangar|homard|hanche|hausse|hiérarchie|hibou|hurlement|haricot|hutte|haie|hareng|hockey|handball|haut|hors|honte|hérisson|hamster|handicap)/i.test(
      c.fr,
    )
  return (
    (/^[aeiouyéèêœâîôüh]/i.test(c.fr) && !aspirated ? 'l’' : c.gender === 'f' ? 'la ' : 'le ') + c.fr
  )
}
function question() {
  const q = queue[pos]
  if (!q.k) return q
  const c = lessonCard(q.k, q.senseOwner ?? q.owner ?? q.lesson),
    m = q.m,
    num = c.kind === 'number',
    letter = c.kind === 'letter'
  const dictation = m === 1 && !num && !letter
  return {
    ...q,
    fr: c.fr,
    area: modes[m],
    prompt:
      m === 1
        ? ''
        : m === 2
          ? letter
            ? 'Letter ' + c.en[0]
            : c.en[0] + (c.gender ? ' (' + c.gender + ')' : '')
          : nounLabel(c),
    answers: dictation || m === 2 || m === 3 ? [c.fr] : c.en,
    hint:
      c.gender && [1, 2].includes(m)
        ? 'Write in French · Include le, la, l’ or les to practise gender'
        : dictation
          ? 'Write what you hear in French'
          : m === 3
            ? 'Say this aloud in French'
            : m === 2
              ? 'Write in French'
              : num
                ? 'Answer in digits'
                : letter
                  ? 'Type the letter'
                  : 'Translate into English',
  }
}
function model(slow = false, after) {
  const q = question()
  if (q.parts || slow) sequence(q.parts || [q.fr], slow, after)
  else speak(q.fr, after)
}
const manualAudio = (q) => q.placement || q.exam != null
function showQuestion() {
  if (sessionTitle === 'Daily practice' && pos === queue.length) extendDaily()
  if (pos === queue.length) {
    const message =
      finish?.() ||
      (sessionTitle === 'Review mistakes' && !missed.length
        ? 'You’ve corrected every mistake.'
        : 'Practice complete!')
    save()
    view(
      `<article class="quiz">${badge('Trophy', 2)}<h1>${score} / ${pos}</h1><p>${message}</p>${missed.length ? button('Review mistakes (' + missed.length + ')', 'reviewMisses()') : ''} ${button('Done', queue[0]?.exam != null ? 'go(0)' : 'back()')}</article>`,
    )
    return
  }
  locked = false
  const q = question()
  const target = sessionTitle === 'Daily practice' ? 200 : queue.length
  const input =
    q.m === 3
      ? `<button class="btn" id="record" onclick="record()">${icon('Mic')}Record</button><div id="listen"></div><div id="compare">${button('Compare pronunciation', 'compare()', 'link')}</div>`
      : q.choices
        ? q.choices
            .map((c, i) => button(c, 'submitAnswer(question().choices[' + i + '])', 'outline'))
            .join(' ')
        : `<form onsubmit="submitAnswer($('#answer').value);return false"><input id="answer" aria-label="Your answer" placeholder="Your answer" autocomplete="off" spellcheck="false" required>
 ${q.m === 2 || q.m === undefined || (q.m === 1 && (q.english || q.phrase || (q.k && cards[q.k].kind === 'word'))) ? '<div class="accents">' + [...'àâçéèêëîïôœùûü'].map((c) => `<button type="button" onclick="accent('${c}')">${c}</button>`).join('') + '</div>' : ''}
 <button class="btn">Check answer</button></form>`
  view(`<div class="session"><div class="between">${button(icon('X') + '<span class="sr">Exit</span>', 'back()', 'link')}<b>${sessionTitle === 'Review mistakes' ? sessionTitle : q.round || sessionTitle}</b><small>${pos + 1}/${target}</small></div>${meter((pos * 100) / target)}
 <article class="quiz ${q.scene ? 'dialogue' : ''}"><strong>${icon(symbols[q.m] || 'PenLine')}${q.area}</strong><p>${q.hint}</p><h1 lang="fr">${q.m === 1 ? button(icon('Volume2', 32) + 'Replay', 'model()', 'outline') : q.prompt}</h1>${q.m === 1 ? button('Slower replay', 'model(true)', 'link') : q.scene ? button(icon('Volume2') + 'Listen', 'model()', 'link') : ''}<small id="audioNote"></small>
 <div id="controls">${input}<div>${button('Reveal answer', 'grade(false,false)', 'link')}</div></div><div id="feedback" aria-live="polite"></div></article></div>`)
  if (q.order) initOrder(q)
  $('#answer')?.focus()
  start = Date.now()
  if (q.m === 1 && !manualAudio(q)) model()
}
function accent(c) {
  const el = $('#answer')
  el.setRangeText(c, el.selectionStart, el.selectionEnd, 'end')
  el.focus()
}
const norm = (x) =>
  x
    .toLowerCase()
    .normalize('NFC')
    .replace(/[’‘]/g, "'")
    .replace(/œ/g, 'oe')
    .replace(/[.!?,…«»“”"]/g, '')
    .replace(/[- ]+/g, ' ')
    .trim()
function submitAnswer(value) {
  const q = question()
  if (!value.trim()) return
  if (q.translation && !q.answers.some((a) => norm(a) === norm(value))) {
    $('#controls').hidden = true
    $('#feedback').innerHTML =
      '<p id="attempt"></p><b>Model translation</b><p lang="fr">' +
      q.fr +
      '</p>' +
      button('Try again', 'grade(false)', 'outline') +
      button('Meaning matches', 'grade(true)')
    $('#attempt').textContent = 'You wrote “' + value + '”'
    return
  }
  if (q.format === 'email') return grade(value.trim().toLowerCase() === q.answers[0])
  if (q.format === 'phone')
    return grade(value.replace(/[ .-]/g, '') === q.answers[0].replaceAll(' ', ''))
  if (q.format === 'letters') return grade(value.toUpperCase().replace(/[ -]/g, '') === q.answers[0])
  if (q.format === 'digits') return grade(value.replace(/[ , ]/g, '') === q.answers[0])
  const clean = (s) =>
    q.m === 0 && (q.phrase || cards[q.k]?.kind === 'word')
      ? norm(s)
          .replace(/^(the|an|a) /, '')
          .replace(/^to /, '')
          .replace(/i'm\b/, 'i am')
          .replace(/it's\b/, 'it is')
      : norm(s)
  const c = cards[q.k]
  const attempt = c?.kind === 'number' && q.m !== 2 ? value.trim().replace(/[ , ]/g, '') : clean(value)
  const alternatives = q.answers.map(clean)
  if (c?.fr === 'tee-shirt' && [1, 2].includes(q.m) && /^(le)?tshirt$/.test(lookupText(value)))
    return grade(true)
  if ([1, 2].includes(q.m) && c?.gender) {
    if (c.originalFr) alternatives.push(norm(c.originalFr))
    alternatives.push(norm(withArticle(c)))
    if (c.plural) alternatives.push(norm('les ' + c.fr), norm('des ' + c.fr))
    else {
      alternatives.push(norm((c.gender === 'f' ? 'une ' : 'un ') + c.fr))
    }
  }
  grade(!!attempt && alternatives.includes(attempt))
}
function grade(ok, attempted = true) {
  if (locked) return
  locked = true
  const q = question(),
    now = Date.now()
  if (attempted) credit(q, ok)
  if (ok) score++
  else missed.push({ ...queue[pos], lesson: q.lesson ?? activeLesson })
  const k = q.k || q.numberKey || q.source
  if (attempted && k) collect(k)
  if (attempted) {
    track(q.k ? cardId(q.k, q.m) : q.id, ok, now)
    const reviewed = q.k || q.numberKey
    if (reviewed && !isPhrase(reviewed)) scheduleReview(reviewed, q.m, ok, now)
    db.log.push({
      day: day(),
      k,
      lesson: q.lesson ?? activeLesson ?? wordLesson.get(k),
      area: q.area,
      ok,
      ms: now - start,
    })
  }
  save()
  if (q.m === 3 && attempted) {
    pos++
    showQuestion()
    return
  }
  stopSound()
  const answer = $('#answer')?.value
  const displayed = cards[k]?.gender ? withArticle(cards[k]) + ' (' + cards[k].gender + ')' : q.fr
  $('#controls').hidden = true
  $('#feedback').innerHTML =
    `<h2 class="${ok ? 'good' : 'bad'}">${ok ? 'Correct!' : 'Keep practicing'}</h2><small id="response"></small><p>${q.fr && !q.scene && q.fr !== q.answers[0] && !q.english ? displayed + ' · ' : ''}${q.fr === q.answers[0] || (q.english && !q.scene) ? displayed : q.answers[0]} ${q.m === 1 && (q.phrase || (q.k && cards[q.k].kind === 'word')) ? ' · ' + (q.phrase ? q.meaning : lessonCard(q.k, q.senseOwner ?? q.owner ?? q.lesson).en[0]) : ''} ${q.fr ? button(icon('Volume2') + '<span class="sr">Listen</span>', 'model()', 'sound') : ''}</p><p id="english" hidden></p>${q.explain ? '<p>' + q.explain + '</p>' : ''}${attribution(q)}<button id="next"  class="btn" onclick="pos++;showQuestion()">Continue ${icon('ArrowRight')}</button>`
  const meaning =
    q.english ||
    (q.k && [2, 3].includes(q.m) ? lessonCard(q.k, q.senseOwner ?? q.owner ?? q.lesson).en[0] : '')
  if (meaning) {
    $('#english').textContent = meaning
    $('#english').hidden = false
  }
  if (answer && !ok) $('#response').textContent = 'Your answer · ' + answer
  $('#next').focus()
  if (q.m === 1 || manualAudio(q)) return
  if (q.fr) model()
  else if (q.answers?.[0]) speak(q.answers[0])
}

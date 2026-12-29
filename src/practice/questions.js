let nextSession, activeLesson
function run(items, title, returnTo, complete, lessonId, restore) {
  nextSession = undefined
  activeLesson = lessonId
  queue =
    items[0]?.activity === 'review' || items[0]?.round || items[0]?.placement || items[0]?.exam != null
      ? items
      : items.slice(0, limit())
  sessionTitle = title
  back = restore || origin()
  finish = complete
  score = pos = 0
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
  const raw = queue[pos]
  if (raw.prepared) return raw.prepared
  const q = { ...baseQuestion() }
  if (q.m === 4 && !q.choices) {
    const lessonId = q.owner ?? q.sourceLesson
    const pool = q.form
      ? activities(lessonId)
          .find((a) => a.kind === 'verb')
          .items.map((t) => ({ fr: t.form.fr, en: englishForm(t.form).answers }))
      : q.phrase
        ? (modules[lessonId]?.phrases || []).map((k) => cards[k])
        : []
    // Short assignments can have fewer than four distinct English answers.
    if (q.form) {
      const forms = conjugated({ ...q.form, persons: undefined })
      for (const f of forms) pool.push({ fr: f.fr, en: englishForm(f).answers })
      if (new Set(pool.map((c) => c.en[0])).size < 4) {
        for (const i of path.slice(0, path.indexOf(lessonId) + 1).reverse()) {
          if (pool.length >= 30) break
          for (const f of verbTasks(i)) pool.push({ fr: f.fr, en: englishForm(f).answers })
        }
      }
    }
    const english = q.answers
    const choices = [q.reverse ? q.fr : english[0]]
    const englishKey = (a) => equivalent(a, { ...q, reverse: false })
    const excluded = new Set(english.flatMap(splitGloss).map(englishKey))
    // Screen distractors as typed translations before switching to strict
    // choice grading. A paraphrase must never compete with the right answer.
    const free =
      q.phrase &&
      (q.reverse ? { ...q, m: 2, prompt: english[0], answers: [q.fr] } : { ...q, m: 0, prompt: q.fr })
    const french = new Set([norm(q.fr)])
    const local = modules[q.owner]?.keys || []
    for (let n = 0; n < 120 && choices.length < 4; n++) {
      const c =
        (q.form || n < 60) && pool.length
          ? pick(pool)
          : cards[pick(n < 90 && local.length ? local : libraryKeys)]
      if (
        !c ||
        french.has(norm(c.fr)) ||
        c.en.flatMap(splitGloss).some((a) => excluded.has(englishKey(a)))
      )
        continue
      if (free && evaluateAnswer(free, q.reverse ? c.fr : c.en[0]).ok) continue
      if (!q.phrase && !q.form && c.kind === 'phrase') continue
      choices.push(q.reverse ? c.fr : c.en[0])
      french.add(norm(c.fr))
      c.en.flatMap(splitGloss).forEach((a) => excluded.add(englishKey(a)))
    }
    if (q.reverse) {
      q.prompt = english[0]
      q.answers = [q.fr]
    }
    q.choices = shuffle(choices)
    q.hint = q.reverse ? 'Choose the French equivalent' : 'Choose the English equivalent'
  }
  if (q.m === 6) {
    q.tiles = shuffle(q.fr.trim().split(/\s+/))
    if (q.tiles.join(' ') === q.fr.trim()) q.tiles.push(q.tiles.shift())
    q.order = []
    q.hint = 'Build the French sentence. Tap a chosen word to put it back.'
  }
  if (q.m === 1 && cards[q.k]?.kind === 'word') {
    const sounds = [
      'ver vers vert verre',
      'mer mère maire',
      'sans sang cent sent',
      'ou où',
      'a à',
      'et est',
      'on ont',
      'son sont',
      'ces ses sais sait',
      'ce se',
      'peu peux peut',
      'foi fois foie',
      'voie voix vois voit',
      'cour cours court',
      'pain pin',
      'eau haut au',
      'la là',
      'mais mes mai',
      'dans dent',
      'saut sceau seau',
      'temps tant',
      'sous sou',
      'cou coup coût',
      'du dû',
      'sur sûr',
      'mon mont',
      'sel selle',
      'compte conte comte',
      'fin faim',
      'air aire ère',
    ]
    const family = sounds.find((g) => g.split(' ').includes(norm(q.fr)))
    if (family) {
      const tokens = (s) => s.toLowerCase().split(/([^\p{L}]+)/u)
      for (const k of modules[q.owner]?.phrases || []) {
        const c = cards[k],
          parts = tokens(c.fr)
        if (c.type === 'sentence' && parts.includes(q.fr.toLowerCase())) {
          q.example = parts.map((t) => (t === q.fr.toLowerCase() ? '____' : t)).join('')
          break
        }
      }
    }
    if (family && !q.example) q.clue = cards[q.k].en[0]
  }
  if (q.item?.kind === 'idiom' || cards[q.phraseKey]?.type === 'idiom') {
    if (q.m === 2 || q.reverse)
      q.hint = q.reverse ? 'Choose the French idiom meaning' : 'Write the French idiom meaning'
    else if (q.m === 0) q.hint = 'What does this French idiom mean?'
    else if (q.m === 1) q.hint = 'Write the French idiom you hear'
    else q.area += ' · Idiom'
  }
  raw.prepared = q
  return q
}
function tiles(index, remove) {
  const q = question()
  if (index != null) {
    if (remove) q.order.splice(q.order.indexOf(index), 1)
    else q.order.push(index)
  }
  const tile = (n, chosen) =>
    button(
      escapeText(q.tiles[n]),
      'tiles(' + n + ',' + chosen + ')',
      chosen ? 'outline' : 'outline unusedTile',
    )
  $('#tiles').innerHTML =
    '<div>' +
    q.order.map((n) => tile(n, true)).join(' ') +
    '</div><hr>' +
    q.tiles.map((_, n) => (q.order.includes(n) ? '' : tile(n, false))).join(' ') +
    (q.order.length === q.tiles.length ? '<p>' + button('Check answer', 'submitTiles()') + '</p>' : '')
  if (index != null) $('#tiles .unusedTile, #tiles .btn')?.focus()
}
function submitTiles() {
  const q = question()
  submitAnswer(q.order.map((i) => q.tiles[i]).join(' '))
}
function baseQuestion() {
  const q = queue[pos]
  if (!q.k) return q
  const c = cards[q.k],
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
    hint: dictation
      ? 'Write in French'
      : m === 3
        ? 'Say this aloud in French'
        : m === 2
          ? 'Write in French'
          : num
            ? 'Answer in digits'
            : letter
              ? 'Type the letter'
              : 'Write in English',
  }
}
function model(slow = false, after) {
  const q = question()
  speak(q.fr, after, slow)
}
const manualAudio = (q) => q.placement || q.exam != null
function choiceButton(label, index, action) {
  return button('<kbd>' + (index + 1) + '</kbd>' + escapeText(label), action, 'outline answerChoice')
}
function formCue(q) {
  const f = q.form || (q.verb && q.tense ? q : null)
  if (f) {
    const person = ['Pronoun', f.person]
    if (q.m === 2) return cueList([person, ['Tense / mood', f.tense]])
    if (q.m === 1) return cueList([person, ['English form', q.meaning || englishForm(f).answers[0]]])
    if (q.m === 0) return cueList([['English form', englishForm(f).label]])
    return ''
  }
  const cues = [
    ['Context', q.m === 1 && cards[q.k]?.context],
    ['Example', q.example],
    ['Meaning', q.clue],
    ['Meaning', q.m === 7 ? q.hint : null],
  ]
  return cueList(cues)
}
function cueList(cues) {
  if (!cues.some(([, v]) => v)) return ''
  return (
    '<dl class="formCue">' +
    cues
      .filter(([, v]) => v)
      .map(([label, v]) => '<div><dt>' + label + '</dt><dd>' + escapeText(v) + '</dd></div>')
      .join('') +
    '</dl>'
  )
}
function showQuestion() {
  if (pos === queue.length) {
    const message = finish?.() || 'Practice complete!'
    save()
    view(
      `<article class="quiz">${badge('Trophy', 2)}<h1>${score} / ${pos}</h1><p>${message}</p>${nextSession ? button('Continue practice', 'nextSession()') : ''} ${button('Done', queue[0]?.exam != null ? 'go(0)' : 'back()')}</article>`,
    )
    $('.quiz button')?.focus()
    return
  }
  locked = false
  const q = question()
  expose(q)
  if (q.rows) return showTable(q)
  const target = queue.length
  const input =
    q.m === 6
      ? '<div id="tiles"></div>'
      : q.m === 3
        ? `<button class="btn" id="record" onclick="record()">${icon('Mic')}Record</button><div id="listen"></div><div id="compare">${button('Compare pronunciation', 'compare()', 'link')}</div>`
        : q.choices
          ? q.choices
              .map((c, i) => choiceButton(c, i, 'submitAnswer(question().choices[' + i + '])'))
              .join(' ')
          : `<form onsubmit="submitAnswer($('#answer').value);return false"><input id="answer" aria-label="Your answer" placeholder="Your answer" autocomplete="off" spellcheck="false" required>
 ${q.m === 2 || q.m === undefined || (q.m === 1 && (q.english || q.phrase || q.form || (q.k && cards[q.k].kind === 'word'))) ? accentKeys() : ''}
 <button class="btn">Check answer</button></form>`
  view(`<div class="session"><div class="between">${button(icon('X') + '<span class="sr">Exit</span>', 'back()', 'link')}<b>${escapeText(q.round || sessionTitle)}</b><small>${pos + 1}/${target}</small></div>${meter((pos * 100) / target)}
 <article class="quiz ${q.scene ? 'dialogue' : ''}"><strong>${icon(symbols[q.m] || 'PenLine')}${q.area}</strong><p>${escapeText(q.m === 7 ? 'Choose the noun’s gender' : q.hint || '')}</p><h1 lang="fr">${q.m === 1 ? button(icon('Volume2', 32) + 'Replay', 'model()', 'outline') : escapeText(q.prompt)}</h1>${q.m === 1 ? button('Slower replay', 'model(true)', 'link') : q.scene ? button(icon('Volume2') + 'Listen', 'model()', 'link') : ''}<small id="audioNote"></small>
 ${formCue(q)}<div id="controls">${input}<div>${button('Reveal answer', 'grade(false,false)', 'link')}</div></div><div id="feedback" aria-live="polite"></div></article></div>`)
  if (q.m === 6) tiles()
  $('#answer, #controls .answerChoice, #record, #tiles button')?.focus()
  start = Date.now()
  if (q.m === 1 && !manualAudio(q)) model()
}
function accentKeys() {
  return db.accents === false
    ? ''
    : '<div class="accents">' +
        [...'àâçéèêëîïôœùûü']
          .map((c) => `<button type="button" onclick="accent('${c}')">${c}</button>`)
          .join('') +
        '</div>'
}
function accent(c) {
  const el = $('#answer') || $('.conji input.lastFrench') || $('#fr0')
  if (!el || el.disabled) return
  el.setRangeText(c, el.selectionStart, el.selectionEnd, 'end')
  el.focus()
}
function submitAnswer(value) {
  const q = question()
  if (locked || !value.trim()) return
  if (q.format === 'email') return grade(value.trim().toLowerCase() === q.answers[0])
  if (q.format === 'phone')
    return grade(value.replace(/[ .-]/g, '') === q.answers[0].replaceAll(' ', ''))
  if (q.format === 'letters') return grade(value.toUpperCase().replace(/[ -]/g, '') === q.answers[0])
  if (q.format === 'digits') return grade(value.replace(/[ , ]/g, '') === q.answers[0])
  if (cards[q.k]?.kind === 'number' && [0, 1].includes(q.m)) value = value.replace(/[ , ]/g, '')
  const d = evaluateAnswer(q, value)
  grade(d.ok, true, d.feedback, d.spelling)
}
function recordAttempt(q, ok) {
  const k = q.k || q.numberKey || q.source,
    now = Date.now()
  credit(q, ok)
  if (k) collect(k)

  track(q.k ? cardId(q.k, q.m) : q.id, ok, now)
  const reviewed = q.item?.id || q.k || q.numberKey
  if (reviewed && (q.item || !isPhrase(reviewed))) scheduleReview(reviewed, q.m, ok, now)
  db.log.push({
    day: day(),
    k,
    lesson: q.lesson ?? activeLesson ?? wordLesson.get(k),
    area: q.area,
    ok,
    ms: now - start,
  })
  save()
}
// Highlight only the changed span. Text always passes through escapeText.
function spellingDiff(value, model) {
  const a = [...value.trim().normalize('NFC')],
    b = [...model.trim().normalize('NFC')]
  let start = 0,
    end = 0
  while (start < a.length && a[start] === b[start]) start++
  while (end < Math.min(a.length, b.length) - start && a.at(-end - 1) === b.at(-end - 1)) end++
  function line(chars, tag) {
    const to = chars.length - end
    return (
      escapeText(chars.slice(0, start).join('')) +
      '<' +
      tag +
      '>' +
      escapeText(chars.slice(start, to).join('') || '·') +
      '</' +
      tag +
      '>' +
      escapeText(chars.slice(to).join(''))
    )
  }
  return '<span class="spelling">' + line(a, 'del') + ' → ' + line(b, 'ins') + '</span>'
}
function grade(ok, attempted = true, feedback = '', spelling) {
  if (locked) return
  locked = true
  const q = question()
  if (ok) score++
  const k = q.k || q.numberKey || q.source
  if (attempted) recordAttempt(q, ok)
  if (q.m === 3 && attempted) {
    pos++
    showQuestion()
    return
  }
  stopSound()
  const answer = $('#answer')?.value
  const displayed = escapeText(cards[k]?.gender ? nounLabel(cards[k]) : q.fr || '')
  $('#controls').hidden = true
  $('#feedback').innerHTML =
    `<h2 class="verdict ${ok ? 'good' : 'bad'}">${feedback || (ok ? 'Correct!' : 'Keep practicing')}</h2><small id="response"></small><p>${q.fr && !q.scene && q.fr !== q.answers[0] && !q.english ? displayed + ' · ' : ''}${q.fr === q.answers[0] || (q.english && !q.scene) ? displayed : escapeText(q.answers[0])} ${q.m === 1 && (q.phrase || (q.k && cards[q.k].kind === 'word')) ? ' · ' + escapeText(q.phrase ? q.meaning : cards[q.k].en[0]) : ''} ${q.fr ? button(icon('Volume2') + '<span class="sr">Listen</span>', 'model()', 'sound') : ''}</p><p id="english" hidden></p>${q.explain ? '<p>' + q.explain + '</p>' : ''}<button id="next"  class="btn" onclick="pos++;showQuestion()">Continue ${icon('ArrowRight')}</button>`
  const meaning =
    (q.form ? q.meaning : '') || q.english || (q.k && [2, 3].includes(q.m) ? cards[q.k].en[0] : '')
  if (meaning) {
    $('#english').textContent = meaning
    $('#english').hidden = false
  }
  if (answer && spelling) {
    $('#response').innerHTML = spellingDiff(answer, spelling)
    const modelLine = $('#response + p')
    const listen = modelLine.querySelector('button')
    modelLine.replaceChildren(...(listen ? [listen] : []))
  } else if (answer && !ok) $('#response').textContent = 'Your answer · ' + answer
  $('#next').focus()
  if (db.readBack === false || q.m === 1 || manualAudio(q)) return
  if (q.fr) model()
  else if (q.answers?.[0]) speak(q.answers[0])
}

// Number keys belong only to the visible quiz, never to text entry or browser shortcuts.
document.addEventListener('keydown', (e) => {
  if (
    e.defaultPrevented ||
    e.repeat ||
    e.isComposing ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.target.closest('input,textarea,select,[contenteditable],dialog') ||
    document.querySelector('dialog[open]')
  )
    return
  if ((e.key === ' ' || e.key === 'Enter') && $('#compare') && !locked) {
    if (
      e.target.closest('button, a, audio') &&
      !e.target.closest('#record, #compare > button, .speechRatings .btn')
    )
      return
    e.preventDefault()
    const gotIt = $('.speechRatings .btn')
    if (gotIt) gotIt.click()
    else compare()
    return
  }
  if (!/^[1-9]$/.test(e.key)) return
  const choice = document.querySelectorAll('.session .answerChoice')[Number(e.key) - 1]
  if (choice && choice.getClientRects().length) {
    e.preventDefault()
    choice.click()
  }
})

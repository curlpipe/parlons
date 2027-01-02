let nextSession, activeLesson, missed, sessionFrontier, dailySession, retrying
const vocabularyGloss = (card, gloss = card.en[0]) =>
  card.type === 'verb'
    ? splitGloss(gloss)
        .map((word) => (/^to /i.test(word) ? word : 'to ' + word))
        .join(' / ')
    : gloss
const greetingContexts = {
  bonjour: 'Greeting someone politely in person during the day',
  allô: 'Greeting someone when answering the phone',
  salut: 'Greeting a friend informally',
}
let wordsByGloss
function vocabularyAlternatives(card) {
  if (!wordsByGloss) {
    wordsByGloss = new Map()
    for (const word of Object.values(cards)) {
      if (word.kind !== 'word') continue
      for (const gloss of word.en.flatMap(splitGloss)) {
        const key = word.type + ':' + norm(vocabularyGloss(word, gloss))
        if (!wordsByGloss.has(key)) wordsByGloss.set(key, new Set())
        wordsByGloss.get(key).add(word)
      }
    }
  }
  const key = card.type + ':' + norm(vocabularyGloss(card))
  return [...(wordsByGloss.get(key) || [])].filter((word) => norm(word.fr) !== norm(card.fr))
}
function run(items, title, returnTo, complete, lessonId, restore, options = {}) {
  if (!practiceContentReady()) {
    return withPracticeContent(() => run(items, title, returnTo, complete, lessonId, restore, options))
  }
  nextSession = undefined
  activeLesson = lessonId
  missed = []
  sessionFrontier = frontier()
  dailySession = !!options.daily
  retrying = !!options.retry
  queue =
    dailySession ||
    retrying ||
    items[0]?.activity === 'review' ||
    items[0]?.round ||
    items[0]?.placement ||
    items[0]?.exam != null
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
  if (cards[q.k || q.source]?.kind === 'word') {
    const card = cards[q.k || q.source]
    q.wordType = { adj: 'adjective', adv: 'adverb' }[card.type] || card.type
    q.meaning = vocabularyGloss(card)
    if (q.m === 2 || q.reverse) {
      const alternatives = vocabularyAlternatives(card)
      const otherGloss = card.en
        .slice(1)
        .find((gloss) =>
          alternatives.every((word) => !word.en.some((value) => norm(value) === norm(gloss))),
        )
      q.vocabularyContext =
        greetingContexts[card.fr] ||
        card.context ||
        (alternatives.length && otherGloss
          ? 'Also means “' + vocabularyGloss(card, otherGloss) + '”'
          : null)
      q.reviewed = alternatives
        .filter((word) => !card.context || word.context === card.context)
        .flatMap((word) => [
          word.fr,
          ...(word.gender
            ? [
                withArticle(word),
                (word.plural ? 'des ' : word.gender === 'f' ? 'une ' : 'un ') + word.fr,
              ]
            : []),
        ])
      if (greetingContexts[card.fr])
        q.reviewed.push(...Object.keys(greetingContexts).filter((word) => word !== card.fr))
    }
  }
  if (q.m === 4 && !q.choices) {
    const lessonId = q.owner ?? q.sourceLesson
    const pool = q.form
      ? ((modules[lessonId] ? activities(lessonId) : [])
          .find((a) => a.kind === 'verb')
          ?.items.map((t) => ({ fr: t.form.fr, en: englishForm(t.form).answers })) ?? [])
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
    const french = new Set([q.fr, ...(q.reverse ? q.reviewed || [] : [])].map(norm))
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
      choices.push(q.reverse ? c.fr : vocabularyGloss(c))
      french.add(norm(c.fr))
      c.en.flatMap(splitGloss).forEach((a) => excluded.add(englishKey(a)))
    }
    if (q.reverse) {
      q.prompt = english[0]
      q.answers = [q.fr]
      delete q.reviewed
    }
    q.choices = shuffle(choices)
    q.hint = q.reverse ? 'Choose the French equivalent' : 'Choose the English equivalent'
  }
  if (q.m === 6) {
    q.tiles = shuffle(q.fr.trim().split(/\s+/))
    if (q.tiles.join(' ') === q.fr.trim()) q.tiles.push(q.tiles.shift())

    q.hint = 'Build the French sentence. Tap a chosen word to put it back.'
  }
  if (q.m === 1 && !manualAudio(q) && cards[q.k]?.kind === 'word') {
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
    prompt: m === 1 ? '' : m === 2 ? (letter ? 'Letter ' + c.en[0] : vocabularyGloss(c)) : nounLabel(c),
    answers: dictation || m === 2 || m === 3 ? [c.fr] : c.en.map((gloss) => vocabularyGloss(c, gloss)),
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
const manualAudio = (q) => q.placement || q.exam != null || q.manualAudio
function questionCues(q) {
  if (q.m === 1) {
    const card = cards[q.k || q.phraseKey]
    const context = card?.context
    const isGloss = context && card.en.flatMap(splitGloss).some((gloss) => norm(gloss) === norm(context))
    return [
      ['Context', !isGloss && context],
      ['Example', q.example],
    ]
  }
  const f = q.form || (q.verb && q.tense ? q : null)
  return [
    ['Context', q.vocabularyContext || ((q.m === 2 || q.reverse) && cards[q.phraseKey]?.context)],
    ['Pronoun', q.m === 2 && f?.person],
    ['Tense / mood', q.m === 2 && f?.tense],
  ]
}
function showQuestion() {
  if (pos === queue.length) {
    const message =
      finish?.() ||
      (retrying && !missed.length ? 'All missed questions answered correctly.' : 'Practice complete!')
    const unlockedIndex = frontier()
    const unlocked =
      unlockedIndex > sessionFrontier && unlockedIndex < path.length && pendingExam() < 0
        ? path[unlockedIndex]
        : null
    const newLevel = unlocked != null && pathLevel(unlocked) > pathLevel(path[sessionFrontier])
    const openLesson = dailySession && unlocked != null ? () => enterLesson(unlocked) : null
    const continuePractice = nextSession
    const done = openLesson || (queue[0]?.exam != null ? () => go(0) : back)
    const retry = missed.length
      ? () => {
          const questions = missed.map(({ prepared, exam, ...raw }) => ({
            ...raw,
            manualAudio: exam != null || raw.manualAudio,
          }))
          run(
            questions,
            'Practice missed questions',
            done,
            () => {
              nextSession = continuePractice
              return missed.length ? 'Keep practising the questions you missed.' : undefined
            },
            activeLesson,
            done,
            { retry: true, daily: dailySession },
          )
        }
      : null
    save()
    stopSound()
    Parlons.showResults({ message, unlocked, newLevel, openLesson, done, retry })
    $('.quiz button')?.focus()
    return
  }
  locked = false
  const q = question()
  expose(q)
  if (q.rows) return showTable(q)
  stopSound()
  Parlons.showPractice(q)

  $('#answer, #controls .answerChoice, #compareAudio, #tiles .unusedTile')?.focus()
  start = Date.now()
  if (q.m === 1 && !manualAudio(q)) model()
}
const accentLetters = 'àâçéèêëîïôœùûü'
function accent(c) {
  const el = $('#answer') || $('.conji input.lastFrench') || $('#fr0')
  if (!el || el.disabled) return
  el.setRangeText(c, el.selectionStart, el.selectionEnd, 'end')
  el.focus()
}
async function submitAnswer(value) {
  const q = question()
  if (locked || !value.trim()) return
  if (q.format === 'email') return grade(value.trim().toLowerCase() === q.answers[0])
  if (q.format === 'phone')
    return grade(value.replace(/[ .-]/g, '') === q.answers[0].replaceAll(' ', ''))
  if (q.format === 'letters') return grade(value.toUpperCase().replace(/[ -]/g, '') === q.answers[0])
  if (q.format === 'digits') return grade(value.replace(/[ , ]/g, '') === q.answers[0])
  if (cards[q.k]?.kind === 'number' && [0, 1].includes(q.m)) value = value.replace(/[ , ]/g, '')
  const d = evaluateAnswer(q, value)
  if (needsVerification(q, d, value) && $('#answer')?.value === value) {
    const input = $('#answer')
    if (!input) return
    locked = true
    input.disabled = true
    const button = input.form.querySelector('button.btn')
    button.disabled = true
    button.textContent = 'Checking translation…'
    const check = await verifyTranslation(q, value)
    // Exiting practice or starting a different session discards a late grade.
    if (!input.isConnected || queue[pos]?.prepared !== q) return
    locked = false
    return grade(
      check.valid === true,
      true,
      d.feedback,
      d.spelling,
      check.valid ? 'valid alternative' : d.verdict,
      check,
    )
  }
  grade(d.ok, true, d.feedback, d.spelling, d.verdict)
}
function recordAttempt(q, ok) {
  const k = q.k || q.numberKey || q.source,
    now = Date.now()
  credit(q, ok)
  if (k) collect(k)

  const form = q.form || (q.verb && q.tense ? q : null)
  track(form ? cardId(form.id, q.m) : q.k ? cardId(q.k, q.m) : q.id, ok, now)
  const reviewed = q.item?.id || q.k || q.numberKey
  if (reviewed && (q.item || !isPhrase(reviewed))) scheduleReview(reviewed, q.m, ok, now)
  db.log.push({
    day: day(),
    k,
    lesson:
      q.lesson ??
      q.sourceLesson ??
      activeLesson ??
      (cards[k]?.kind === 'word' ? cards[k].module : undefined),
    area: q.area,
    kind: q.item?.kind || (form ? 'verb' : (cards[q.phraseKey]?.type ?? (k ? 'word' : undefined))),
    ok,
    ms: now - start,
  })
  save()
}
// Highlight only the changed span. Text always passes through escapeText.
// Align separate edits, with bounded memory for long pasted answers.
function comparisonLines(value, model) {
  const reference = Array.from(model.trim().normalize('NFC')),
    answer = Array.from(value.trim().normalize('NFC'))
  const a = reference.map((char) => char.toLowerCase()),
    b = answer.map((char) => char.toLowerCase())
  const width = b.length + 1
  const common = [new Set(), new Set()]
  if ((a.length + 1) * width <= 250000) {
    const lengths = new Uint16Array((a.length + 1) * width)
    for (let i = a.length - 1; i >= 0; i--)
      for (let j = b.length - 1; j >= 0; j--) {
        const k = i * width + j
        lengths[k] =
          a[i] === b[j] ? 1 + lengths[k + width + 1] : Math.max(lengths[k + 1], lengths[k + width])
      }
    for (let i = 0, j = 0; i < a.length && j < b.length;) {
      const k = i * width + j
      if (a[i] === b[j]) {
        common[0].add(i++)
        common[1].add(j++)
      } else if (lengths[k + width] >= lengths[k + 1]) i++
      else j++
    }
  }
  function line(chars, keep, tag, label) {
    const parts = []
    chars.forEach((c, i) => {
      const changed = !keep.has(i)
      if (parts.at(-1)?.changed !== changed) parts.push({ changed, text: '' })
      parts.at(-1).text += c
    })
    return { parts, label, tag }
  }
  return [
    line(reference, common[0], 'ins', 'Course answer'),
    line(answer, common[1], 'del', 'Your answer'),
  ]
}
function grade(ok, attempted = true, feedback = '', spelling, verdict, verification) {
  if (locked) return
  locked = true
  const q = question()
  const k = q.k || q.numberKey || q.source
  const answer = $('#answer')?.value
  const review = !!(attempted && !ok && answer?.trim() && sentenceReview(q))
  function commit(correct) {
    if (correct) score++
    else missed.push(queue[pos])
    if (attempted) recordAttempt(q, correct)
  }
  if (!review) commit(ok)
  let advanced = false
  function advance(accepted) {
    if (advanced) return
    advanced = true
    if (review) commit(accepted)
    pos++
    showQuestion()
  }
  stopSound()
  const displayed = cards[k]?.gender ? nounLabel(cards[k]) : q.fr || ''
  const meaning =
    q.meaning ||
    q.english ||
    (q.verb && q.tense && englishForm(q).answers[0]) ||
    cards[q.phraseKey]?.en[0] ||
    cards[k]?.en[0] ||
    ([0, 4].includes(q.m) && !q.reverse && q.fr ? q.answers[0] : '') ||
    (q.m === 2 && q.fr && q.prompt !== q.fr ? q.prompt : '')
  const showDiff = !!(
    answer &&
    (spelling ||
      (!ok && attempted && (q.phrase || q.k || q.form) && !q.choices && !q.format) ||
      (ok && verdict === 'valid alternative'))
  )
  Parlons.showPractice(q, {
    ok,
    feedback: ok && showDiff ? '' : feedback,
    answer,
    showDiff,
    meaning,
    displayed,
    review,
    verification,
    advance,
  })
  $('#next').focus()
  if (db.readBack === false || [1, 3].includes(q.m) || manualAudio(q)) return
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
  if (
    (e.key === ' ' || e.key === 'Enter') &&
    $('#compareAudio') &&
    !locked &&
    !e.target.closest('button, a, audio')
  ) {
    e.preventDefault()
    compare()
    return
  }
  if (!/^[1-9]$/.test(e.key)) return
  const choice = document.querySelectorAll('.session .answerChoice')[Number(e.key) - 1]
  if (choice && choice.getClientRects().length) {
    e.preventDefault()
    choice.click()
  }
})

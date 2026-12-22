// A phrase is a production/listening prompt, never a flashcard or a scheduled review.
function phraseTask(key, m) {
  const { fr, en } = cards[key]
  return {
    id: 'phrase:' + key + ':' + m,
    phrase: true,
    m,
    fr,
    meaning: en[0],
    area: 'Phrases',
    prompt: m === 1 ? '' : m === 2 ? en[0] : fr,
    answers: m === 0 ? en : [fr],
    hint: [
      'Translate the phrase into English',
      'Write the phrase you hear',
      'Write the phrase in French',
      'Say the phrase aloud',
    ][m],
    english: m === 2 ? en[0] : undefined,
  }
}
// Each slot records the latest answer for one distinct task. A short round cannot certify a larger bank.
const reviewLesson = (l) => bands()[l].findLast((i) => modules[i].type === 'grammar')
const plans = new Map()
function bankPlan(i) {
  if (plans.has(i)) return plans.get(i)
  const m = modules[i],
    list = [],
    all = bankKeys(i)
  const add = (id, title, icon, bank, layout) => {
    if (!bank.length) return
    const stable =
      m.type === 'scene' || layout
        ? bank
        : bank.sort((a, b) =>
            String(a.k || a.id || a.hint).localeCompare(String(b.k || b.id || b.hint), 'en'),
          )
    list.push({
      id,
      title,
      icon,
      total: stable.length,
      layout,
      phrase: !!stable[0].phrase,
      slot: (k) => stable.findIndex((q) => q.k === k),
      items: (n = limit()) => {
        const state = localMarks(i, { id, layout })
        const ranked = stable.map((q, j) => ({
          ...q,
          lesson: id === 'review' ? q.lesson : i,
          owner: i,
          activity: id,
          slot: j,
        }))
        const group = (q) => (state[q.slot] === '1' ? 2 : state[q.slot] === '0' ? 1 : 0)
        return (
          m.type === 'scene'
            ? ranked.sort((a, b) => group(a) - group(b))
            : priority(ranked, (q) => (q.k ? cardId(q.k, q.m) : q.id)).sort(
                (a, b) => group(a) - group(b),
              )
        )
          .slice(0, n)
          .map((q) => (q.choices ? { ...q, choices: shuffle(q.choices) } : q))
      },
    })
  }
  if (m.type === 'scene') {
    add('core', 'Read & respond', 'BookOpen', scenario(i))
    add(
      'sentences',
      'Sentences in context',
      'Layers',
      sentenceQuestions(i, Infinity, 'choice', sentenceBank(i)),
    )
  } else {
    // Share the legacy ordering across all four modes.
    const sorted = [...all].sort((a, b) => a.localeCompare(b, 'en'))
    const partitions = [[], []]
    sorted.forEach((key, index) => partitions[Number(isPhrase(key))].push(index))
    for (const [mode, id, title, icon] of [
      [0, 'core', 'Read and translate', 'BookOpen'],
      [1, 'dictation', 'Listening check', 'Headphones'],
      [2, 'write', 'Write in French', 'PenLine'],
      [3, 'say', 'Say it aloud', 'Mic'],
    ]) {
      // Keep each old answer at its original sorted index. Both activity groups
      // project onto that same mastery string, even after a backup import.
      for (const phrase of [false, true]) {
        const slots = partitions[Number(phrase)]
        const mixed = slots.length !== sorted.length
        const activity = phrase && mixed ? 'phrase-' + id : id
        add(
          activity,
          title,
          icon,
          slots.map((j) => (phrase ? phraseTask(sorted[j], mode) : { k: sorted[j], m: mode })),
          { slots, size: sorted.length, task: id },
        )
      }
    }
    if (!isDrill(i)) {
      add(
        'gender',
        'Masculine or feminine?',
        'Languages',
        all.filter((k) => cards[k].gender).map((k) => genderItem(k, i)),
      )
      const vs = lessonVerbs(i, all)
      if (vs.length && m.stage >= 11) {
        const items = vs.flatMap((v) => {
          const { pp, aux, base } = verbs[v]
          const pair = [
            {
              id: 'aux:' + v,
              fr: v,
              prompt: v,
              hint: 'Choose the auxiliary',
              choices: ['être', 'avoir'],
              answers: [aux],
              area: 'Auxiliary',
            },
            {
              id: 'pp:' + v,
              fr: pp,
              prompt: v,
              hint: 'Base past participle',
              answers: [pp],
              area: 'Participle',
            },
          ]
          if (aux === 'être' && base === v && verbs[v].persons.includes(5)) {
            const fr = withSubject('elles', form(v, 'Passé composé', 5), 'Passé composé')
            pair.push({
              id: 'agree:' + v,
              fr,
              prompt: 'Elles sont ___',
              hint: v + ' · Agree the participle',
              answers: [fr.split(' ').at(-1)],
              area: 'Agreement',
            })
          }
          return pair
        })
        add('past', 'Passé composé', 'History', items)
      }
      if (vs.length)
        add(
          'verbs',
          'Conjugation · ' + focusedTense(i),
          'PenLine',
          verbQuiz(i, focusedTense(i), Infinity, vs),
        )
      for (const [id, title, mode] of [
        ['sentences', 'Sentences in context', 'choice'],
        ['gap', 'Fill the gap', 'gap'],
        ['order', 'Rebuild the sentences', 'order'],
      ])
        add(id, title, 'Layers', sentenceQuestions(i, Infinity, mode, sentenceBank(i)))
    }
  }
  for (const g of lessonGrammar(i))
    add('grammar' + g, grammarSets[g][0], 'Target', [...grammarQuestions[g]])
  for (const g of prepGroups.filter((g) => g.lesson === i))
    add(g.id, g.title, 'Target', [...g.questions])
  const l = pathLevel(i)
  if (i === reviewLesson(l))
    add(
      'review',
      'Preposition Buster · ' + levels[l] + ' review',
      'Trophy',
      prepGroups.filter((g) => pathLevel(g.lesson) <= l).flatMap((g) => g.questions),
    )
  if (i === 20 || i === 27 || i === 1) {
    const count = i === 1 ? 20 : 50
    list.push({
      id: 'random',
      title: 'Random numbers · ' + m.title,
      icon: 'Hash',
      total: count,
      items: (n = limit()) => {
        const state = marks(i, 'random')
        return shuffle(Array.from({ length: count }, (_, j) => j))
          .sort((a, b) => (state[a] || '').localeCompare(state[b] || ''))
          .slice(0, n)
          .map((slot) => {
            const value = i === 20 ? randomNumber(0) : integer(0, i === 1 ? 99 : 999)
            return { ...numberPrompt(value, slot % 4), slot, activity: 'random', owner: i, lesson: i }
          })
      },
    })
  }
  add(
    'examples',
    'Grammar & culture in context',
    'BookOpen',
    lessonExamples(i).map(([fr, en]) => ({
      id: 'example:' + i + ':' + fr,
      fr,
      english: en,
      prompt: en,
      answers: [fr],
      hint: 'Translate into French',
      translation: true,
    })),
  )
  // Imported tasks append in file order. Keep the original mastery slots intact.
  if (m.importKeys || m.importSentences) {
    const extra = (id, title, icon, items) =>
      add(id, title, icon, items, {
        task: 'extra-' + id,
        size: items.length,
        slots: items.map((_, j) => j),
      })
    importedSentenceTasks(i, extra)
    const words = (m.importKeys || []).filter((k) => !isPhrase(k))
    const phrases = (m.importKeys || []).filter(isPhrase)
    for (const [mode, id, title, icon] of [
      [0, 'core', 'Read and translate', 'BookOpen'],
      [1, 'dictation', 'Listening check', 'Headphones'],
      [2, 'write', 'Write in French', 'PenLine'],
      [3, 'say', 'Say it aloud', 'Mic'],
    ]) {
      extra(
        id,
        title,
        icon,
        words.map((k) => ({ k, m: mode })),
      )
      extra(
        'phrase-' + id,
        title,
        icon,
        phrases.map((k) => phraseTask(k, mode)),
      )
    }
    extra(
      'gender',
      'Masculine or feminine?',
      'Languages',
      words.filter((k) => cards[k].gender).map((k) => genderItem(k, i)),
    )
    extra(
      'examples',
      'Grammar & culture in context',
      'BookOpen',
      (m.importSentences || []).map(([fr, en]) => ({
        id: 'extra:' + i + ':' + fr,
        fr,
        english: en,
        prompt: en,
        answers: [fr],
        hint: 'Translate into French',
        translation: true,
      })),
    )
  }
  plans.set(i, list)
  return list
}
function localMarks(bank, a) {
  const state = marks(bank, a.layout?.task ?? a.id)
  return a.layout ? a.layout.slots.map((j) => state[j] || '-').join('') : state
}
function originalSlot(bank, a, slot) {
  return {
    bank,
    slot: a.layout?.slots[slot] ?? slot,
    bankSize: a.layout?.size ?? a.total,
    taskId: a.layout?.task ?? a.id,
  }
}
// Keep progress slots tied to the original banks when lessons are combined.
const lessonPlans = new Map()
function activities(i) {
  if (lessonPlans.has(i)) return lessonPlans.get(i)
  const groups = new Map()
  for (const bank of sourcesFor(i))
    for (const a of bankPlan(bank)) {
      const id =
        bank === modules[i].dialogue && a.id === 'core'
          ? 'dialogue'
          : a.phrase && studyKeys(i).length && !a.id.startsWith('phrase-')
            ? 'phrase-' + a.id
            : a.id
      if (!groups.has(id))
        groups.set(id, { id, title: a.title, icon: a.icon, phrase: a.phrase, parts: [] })
      groups.get(id).parts.push({ bank, a })
    }
  const order = [
    'core',
    'dictation',
    'gender',
    'verbs',
    'past',
    'write',
    'say',
    'reading',
    'listening',
    'sentences',
    'gap',
    'order',
    'dialogue',
    'random',
    'review',
  ]
  const rank = (id) => (order.includes(id) ? order.indexOf(id) : 4.5)
  const list = [...groups.values()].sort((a, b) => rank(a.id) - rank(b.id))
  for (const g of list) {
    g.total = g.parts.reduce((t, p) => t + p.a.total, 0)
    g.state = () =>
      g.parts
        .map(({ a, bank }) =>
          bank !== i && finished(bank) ? '1'.repeat(a.total) : localMarks(bank, a).padEnd(a.total, '-'),
        )
        .join('')
    g.items = (n = limit()) => {
      const rows = []
      for (const { bank, a } of g.parts) {
        const state = localMarks(bank, a)
        for (const q of a.items(n)) {
          const seen = bank !== i && finished(bank) ? '1' : state[q.slot]
          rows.push({
            ...q,
            ...originalSlot(bank, a, q.slot),
            owner: i,
            lesson: g.id === 'review' ? q.lesson : i,
            activity: g.id,
            priority: seen === '1' ? 2 : seen === '0' ? 1 : 0,
          })
        }
      }
      return rows.sort((a, b) => a.priority - b.priority).slice(0, n)
    }
    g.locate = (k) => {
      for (const { a, bank } of g.parts) {
        const slot = a.slot?.(k)
        if (slot >= 0) return originalSlot(bank, a, slot)
      }
    }
  }
  lessonPlans.set(i, list)
  return list
}
function wholeLesson(i) {
  if (!requireLesson(i)) return
  const items = activities(i).flatMap((a) => a.items(Infinity).map((q) => ({ ...q, round: a.title })))
  run(
    items,
    modules[i].title,
    () => lesson(i),
    () => (finished(i) ? 'Lesson complete!' : activityCount(i) + ' complete · Progress saved.'),
    i,
  )
}
function lessonGrammar(i) {
  return { 3: [1], 5: [0], 7: [2], 9: [3] }[i] || []
}
const marks = (i, id) => db.mastery?.[i]?.[id] || ''
function result(i, a) {
  const s = a.state(),
    attempted = s.replaceAll('-', '').length,
    right = s.replace(/[^1]/g, '').length
  return { attempted, right, passed: attempted === a.total && right * 5 >= 4 * a.total }
}
const activityPassed = (i, id) =>
  finished(i) ||
  result(
    i,
    activities(i).find((a) => a.id === id),
  ).passed
function activityRatio(i) {
  if (finished(i)) return 1
  const list = activities(i)
  return (
    list.reduce(
      (sum, a) =>
        sum +
        Math.min(1, result(i, a).right / Math.ceil(0.8 * a.total), result(i, a).attempted / a.total),
      0,
    ) / list.length
  )
}
function activityCount(i) {
  const list = activities(i)
  return list.filter((a) => activityPassed(i, a.id)).length + ' / ' + list.length + ' activities'
}
function credit(q, ok) {
  const i = q.owner
  if (i == null || finished(i)) return
  const list = activities(i),
    a = list.find((a) => a.id === q.activity)
  db.mastery ??= {}
  const bank = q.bank ?? i,
    task = q.taskId ?? a.id
  Parlons.changed('mastery', bank)
  const record = (db.mastery[bank] ??= {})
  const slots = marks(bank, task)
    .padEnd(q.bankSize ?? a.total, '-')
    .split('')
  slots[q.slot] = ok ? '1' : '0'
  record[task] = slots.join('')
  if (list.every((a) => result(i, a).passed)) {
    db.done.push(i)
    saveBest(i, Math.floor(Math.min(...list.map((a) => (100 * result(i, a).right) / a.total))))
    level = activeLevel()
  }
}
function startActivity(i, id) {
  if (!requireLesson(i)) return
  const a = activities(i).find((a) => a.id === id)
  run(
    a.items(),
    a.phrase ? 'Phrases · ' + a.title : a.title,
    () => lesson(i),
    () =>
      finished(i) ? modules[i].title + ' complete!' : activityCount(i) + ' complete · Progress saved.',
    i,
  )
}

const tourSteps = [
  [
    'Welcome to Parlons',
    'Start at A1 or take the level test to find your starting point. You can skip any question you’re unsure about.',
  ],
  [
    'Open a unit',
    'Choose a unit on Learn to see its lessons. Read the grammar guide, answer every item and score at least 80% in each activity. A final exam opens the next level.',
  ],
  ['Try a flashcard', 'What does bonjour mean?'],
  [
    'Practise the tricky bits',
    'Your answers build your global deck. Daily practice revisits difficult material. Statistics shows which lessons need work.',
  ],
]
function tutorial(step = 0) {
  const dialog = $('#tour') || document.body.appendChild(document.createElement('dialog'))
  dialog.id = 'tour'
  dialog.setAttribute('aria-labelledby', 'tourTitle')
  dialog.oncancel = () => endTour()
  const [title, copy] = tourSteps[step]
  dialog.innerHTML = `<small>Getting started · ${step + 1} / 4</small><h2 id="tourTitle">${title}</h2><p>${copy}</p>
 ${step === 2 ? button('Goodbye', 'tourAnswer(false)', 'outline') + ' ' + button('Hello', 'tourAnswer(true)', 'outline') + '<p id="tourResult" role="status"></p>' : ''}
 <div class="between">${button('Skip tutorial', 'endTour()', 'link')}${step === 3 ? button('Let’s go', 'endTour()') : button('Next', 'tutorial(' + (step + 1) + ')')}</div>`
  if (!dialog.open) dialog.showModal()
  dialog.querySelector('.btn').focus()
}
function tourAnswer(correct) {
  $('#tourResult').textContent = correct
    ? 'Exactly! Bonjour means hello.'
    : 'Goodbye is au revoir. Try again.'
}
function endTour() {
  db.tutorial = true
  save()
  $('#tour')?.remove()
}

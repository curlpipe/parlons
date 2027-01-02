function phraseTask(key, m) {
  const { fr, en } = cards[key]
  return {
    id: 'phrase:' + key + ':' + m,
    phrase: true,
    phraseKey: key,
    m,
    fr,
    meaning: en[0],
    area: 'Phrases',
    prompt: m === 1 ? '' : m === 2 || m === 6 ? en[0] : fr,
    answers: m === 0 || m === 4 ? en : [fr],
    hint: [
      'Translate the phrase into English',
      'Write the phrase you hear',
      'Write the phrase in French',
      'Say the phrase aloud',
    ][m],
    english: m === 2 ? en[0] : undefined,
  }
}
const rules = {
  word: { required: [0, 1, 3], coverage: 80, accuracy: 65 },
  verb: { required: [1, 3, 5], coverage: 100, accuracy: 80 },
  idiom: { required: [0, 1, 2, 3, 4], coverage: 100, accuracy: 80 },
  sentence: { required: [0, 1, 3], coverage: 80, accuracy: 70 },
  expression: { required: [0, 1, 3], coverage: 80, accuracy: 70 },
}
const plans = new Map()
function conjugationItems(assignments) {
  return assignments.flatMap((assignment) => {
    const rows = conjugated(assignment)
    return rows.map((form) => ({ id: form.id, kind: 'verb', form, rows }))
  })
}
function cardItem(k) {
  return { id: k, k, kind: isPhrase(k) ? cards[k].type : 'word' }
}
function activities(i) {
  if (plans.has(i)) return plans.get(i)
  const m = modules[i],
    list = []
  function add(title, kind, items, optional = false) {
    if (items.length) list.push({ i, title, kind, items, total: items.length, optional })
  }
  const packs = Object.entries(m.packs)
  for (const [title, keys] of packs)
    if (!optionalPack(i, title)) add(title, 'word', keys.map(cardItem))
  add('Conjugations', 'verb', conjugationItems(m.assignments))
  for (const [kind, title] of [
    ['idiom', 'Idioms'],
    ['sentence', 'Sentences'],
    ['expression', 'Expressions'],
  ])
    add(title, kind, m.phrases.filter((k) => cards[k].type === kind).map(cardItem))
  // Optional packs come last so existing links to custom selections retain their slots.
  for (const [title, keys] of packs)
    if (optionalPack(i, title)) add(title, 'word', keys.map(cardItem), true)
  plans.set(i, list)
  return list
}
const requiredActivities = (i) => activities(i).filter((group) => !group.optional)
// Unrated entries contribute zero once there is enough evidence to rate the
// parent. Use equal weights at each level instead of pooling unrelated answers.
function averageConfidence(rates) {
  if (!rates.some((rate) => rate != null)) return null
  return rates.reduce((sum, rate) => sum + (rate ?? 0), 0) / rates.length
}
function collectLessonConfidence(areas, answer, id) {
  if (!modules[id]) return
  const kind =
    answer.kind ??
    (answer.k
      ? cardItem(answer.k).kind
      : ['Conjugation', 'ConjiTable'].includes(answer.area)
        ? 'verb'
        : undefined)
  if (!kind) return
  const key = id + '|' + kind
  if (!areas.has(key)) areas.set(key, [])
  keepConfidenceAnswer(areas.get(key), answer.ok)
}
function lessonConfidenceSummary(id, areas) {
  const byArea = new Map()
  for (const kind of new Set(activities(id).map((group) => group.kind))) {
    const window = areas.get(id + '|' + kind) || []
    byArea.set(kind, confidenceScore(window.filter(Boolean).length, window.length))
  }
  const rates = [...byArea.values()].map(({ rate }) => rate)
  const average = averageConfidence(rates)
  return {
    byArea,
    tried: rates.filter((rate) => rate != null).length,
    average,
    level: confidenceLevel(average),
  }
}
const marksFor = (i, item, mode) => db.mastery?.[i]?.[cardId(item.id, mode)] || ''
function passes(i, item, mode) {
  const marks = marksFor(i, item, mode)
  return (
    marks.length >= 3 &&
    100 * marks.replaceAll('0', '').length >= rules[item.kind].accuracy * marks.length
  )
}
function result(i, a) {
  const rule = rules[a.kind]
  let seen = 0,
    right = 0
  for (const item of a.items) {
    if (db.mastery?.[i]?.['seen:' + item.id]) seen++
    if (rule.required.every((mode) => passes(i, item, mode))) right++
  }
  const passed = right * 100 >= a.total * rule.coverage && (a.kind !== 'word' || seen === a.total)
  return { right, seen, passed, ratio: a.total ? right / a.total : 0 }
}
function activityRatio(i) {
  const groups = requiredActivities(i)
  const total = groups.reduce((n, g) => n + g.total, 0)
  return total ? groups.reduce((n, g) => n + result(i, g).right, 0) / total : 0
}
function expose(q) {
  let changed = false
  if (q.globalKey) {
    if (db.reviewBudget?.day !== day()) db.reviewBudget = { day: day(), used: [] }
    if (!db.reviewBudget.used.includes(q.globalKey)) {
      db.reviewBudget.used.push(q.globalKey)
      changed = true
    }
  }
  const ids = q.rows
    ? q.rows.map((r) => r.id)
    : [q.item?.id || q.k || q.phraseKey || (q.verb ? q.id : null) || q.source || q.numberKey]
  for (const id of ids)
    if (id && !db.seen[id]) {
      db.seen[id] = true
      Parlons.changed('seen', id)
      changed = true
    }
  if (q.owner == null || !q.item || q.item.kind !== 'word') {
    if (changed) save()
    return
  }
  const record = ((db.mastery ??= {})[q.owner] ??= {})
  const key = 'seen:' + q.item.id
  if (!record[key]) {
    record[key] = '1'
    Parlons.changed('mastery', q.owner)
    checkCompletion(q.owner)
    changed = true
  }
  if (changed) save()
}
function credit(q, ok) {
  const i = q.owner
  if (i == null || !q.item) return
  const record = ((db.mastery ??= {})[i] ??= {})
  const key = cardId(q.item.id, q.m)
  record['seen:' + q.item.id] = '1'
  record[key] = ((record[key] || '') + (ok ? '1' : '0')).slice(-20)
  Parlons.changed('mastery', i)
  checkCompletion(i)
}
function checkCompletion(i) {
  if (!modules[i] || finished(i) || !available(i)) return false
  const groups = requiredActivities(i)
  if (!groups.length || !groups.every((a) => result(i, a).passed)) return false
  db.done.push(i)
  ;(db.completedOn ??= {})[i] = day()
  saveBest(i, Math.floor(Math.min(...groups.map((a) => 100 * result(i, a).ratio))))
  level = activeLevel()
  return true
}
function availableModes(item) {
  if (item.kind === 'word' && cards[item.k].gender) return [0, 1, 2, 3, 4, 7]
  if (item.kind === 'idiom') return [0, 1, 2, 3, 4]
  if (item.kind === 'verb') return [0, 1, 2, 3, 4, 5]
  const card = cards[item.k]
  return isPhrase(item.k) && (card.tiles ?? card.fr.trim().includes(' '))
    ? [0, 1, 2, 3, 4, 6]
    : [0, 1, 2, 3, 4]
}
function makeQuestion(i, item, m) {
  const base = { owner: i, lesson: i, item, m, id: cardId(item.id, m) }
  if (m === 4) base.reverse = Math.random() < 0.5
  if (i == null || !available(i)) {
    base.sourceLesson = i
    delete base.owner
    delete base.lesson
  }
  if (m === 7) return { ...genderItem(item.k), ...base }
  if (item.form) {
    const f = item.form,
      en = englishForm(f)
    if (m === 5) return { ...base, rows: item.rows, form: f, fr: f.fr, area: modes[m] }
    return {
      ...base,
      fr: f.fr,
      form: f,
      area: modes[m],
      hint:
        m === 1
          ? 'Write the full French form you hear'
          : m === 3
            ? 'Say the full form aloud'
            : m === 2
              ? 'Write the full French form'
              : 'Write in English',
      prompt: m === 1 ? '' : m === 2 ? en.answers[0] : f.fr,
      answers: m === 0 || m === 4 ? en.answers : [f.fr],
      meaning: en.answers[0],
    }
  }
  return isPhrase(item.k)
    ? { ...phraseTask(item.k, m), ...base, area: modes[m] }
    : { ...base, k: item.k }
}
// A prompt is unique by item and skill. One table covers the full assignment.
function buildSession(groups, selected = null, size = limit(), excluded = []) {
  const now = Date.now(),
    output = [],
    last = new Map(),
    used = new Set(excluded)
  const buckets = groups
    .map((a) => {
      const pending = !a.dueOnly && !result(a.i, a).passed
      const candidates = []
      for (const item of a.items) {
        for (const m of availableModes(item)) {
          if (selected && !selected.includes(m)) continue
          if (m === 5 && item.form !== item.rows[0]) continue
          const ids = m === 5 ? item.rows.map((r) => r.id) : [item.id]
          if (a.dueOnly && !ids.some((id) => review(id, m)?.due <= now)) continue
          const optional = !rules[item.kind].required.includes(m)
          const score =
            Math.max(
              ...ids.map((id) => {
                const t = { id, kind: item.kind },
                  h = marksFor(a.i, t, m),
                  r = review(id, m)
                const overdue = r ? Math.min(5, Math.max(0, (now - r.due) / reviewDay)) : 0
                return (
                  (pending && !optional && !passes(a.i, t, m) ? 10 : 0) +
                  (r?.due <= now ? 4 : 0) +
                  overdue +
                  (!h ? 2 : 0) +
                  (h.endsWith('0') ? 1 : 0)
                )
              }),
            ) + Math.random()
          candidates.push({ ids, item, m, optional, score })
        }
      }
      return { ...a, pending, candidates: candidates.sort((x, y) => y.score - x.score) }
    })
    .filter((a) => a.candidates.length)
  const ordered = shuffle(buckets).sort(
    (a, b) => Number(b.pending) - Number(a.pending) || b.candidates[0].score - a.candidates[0].score,
  )
  function take(a, unseen = false) {
    const extra = !a.dueOnly && !selected && output.length % 6 === 4
    let best = -Infinity,
      choice
    for (const x of a.candidates) {
      if (x.ids.some((id) => used.has(cardId(id, x.m)))) continue
      const previous = Math.max(...x.ids.map((id) => last.get(id) ?? -10))
      if (unseen && (previous >= 0 || db.mastery?.[a.i]?.['seen:' + x.item.id])) continue
      const score =
        x.score + (extra && x.optional ? 22 : 0) - Math.max(0, 5 - output.length + previous) * 8
      if (score > best) {
        best = score
        choice = x
      }
    }
    if (!choice) return
    const { item, m, ids } = choice
    for (const id of ids) {
      last.set(id, output.length)
      used.add(cardId(id, m))
    }
    const q = makeQuestion(a.i, item, m)
    q.round = a.title
    output.push(q)
  }
  const quota = Math.ceil(size / 5)
  while (output.length < quota) {
    const before = output.length
    for (const a of ordered) {
      if (output.length >= quota) break
      if (a.kind === 'word' && !a.dueOnly) take(a, true)
    }
    if (before === output.length) break
  }
  while (output.length < size) {
    const start = output.length
    for (const a of ordered) {
      if (output.length >= size) break
      take(a)
    }
    if (start === output.length) break
  }
  return output
}
function practise(groups, title, selected, size = limit()) {
  if (!practiceContentReady()) return withPracticeContent(() => practise(groups, title, selected, size))
  const items = buildSession(groups, selected, size)
  if (!items.length) return
  const restore = origin()
  function begin(next) {
    run(
      next,
      title,
      restore,
      () => {
        const pending = groups.filter((a) => !result(a.i, a).passed)
        if (!pending.length) return 'All selected sections complete.'
        if (!selected)
          nextSession = () =>
            begin(
              buildSession(
                pending.filter((a) => !result(a.i, a).passed),
                null,
                size,
              ),
            )
        return (
          'Progress saved. ' +
          pending.length +
          (pending.length === 1 ? ' section remaining.' : ' sections remaining.')
        )
      },
      undefined,
      restore,
    )
  }
  begin(items)
}
function practiseCustom(groups, types, references, size) {
  if (!practiceContentReady())
    return withPracticeContent(() => practiseCustom(groups, types, references, size))
  if (!references.length) return practise(groups, 'Custom lesson', types, size)
  const lessonQuestions = groups.length ? buildSession(groups, types, Math.ceil(size / 2)) : []
  const tableQuestions = buildSession(references, types, size - lessonQuestions.length)
  if (groups.length && lessonQuestions.length + tableQuestions.length < size) {
    const used = lessonQuestions.flatMap((q) =>
      q.rows ? q.rows.map((row) => cardId(row.id, q.m)) : [q.id],
    )
    lessonQuestions.push(
      ...buildSession(groups, types, size - lessonQuestions.length - tableQuestions.length, used),
    )
  }
  const questions = shuffle([...lessonQuestions, ...tableQuestions])
  if (questions.length) run(questions, 'Custom lesson', origin())
}
function practicePhrase(key, title) {
  if (!practiceContentReady()) return withPracticeContent(() => practicePhrase(key, title))
  const item = cardItem(key),
    i = cards[key].module
  const items = buildSession([{ i, items: [item], kind: item.kind, title, total: 1 }])
  run(items, title, origin())
}
function wholeLesson(i) {
  if (!requireLesson(i)) return
  const all = requiredActivities(i)
  const pending = all.filter((a) => !result(i, a).passed)
  practise(pending.length ? pending : all, modules[i].title)
}
function mixedDeck(i, kind) {
  const owner = i <= -10000 ? packFor(i).i : i >= 0 ? i : undefined
  practiseCards(
    pool(i).filter((k) => !kind || cards[k].kind === kind),
    'Vocabulary',
    owner,
  )
}
function practiseCards(keys, title, owner) {
  const groups = new Map()
  for (const k of keys) {
    const i = owner ?? cards[k].module
    const item = cardItem(k)
    const id = i + '|' + item.kind
    if (!groups.has(id)) groups.set(id, { i, kind: item.kind, title, items: [], total: 0 })
    const group = groups.get(id)
    group.items.push(item)
    group.total++
  }
  practise([...groups.values()], title)
}

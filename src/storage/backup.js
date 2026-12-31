function downloadProgress() {
  Parlons.download(db)
}
function checkedProgress(text) {
  const data = JSON.parse(text, (key, value) => {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) throw Error()
    return value
  })
  const record = (x) => x && typeof x === 'object' && !Array.isArray(x)
  const integer = (x) => Number.isSafeInteger(x) && x >= 0
  const bag = (value, check) => record(value) && Object.values(value).every(check)
  const lesson = integer
  const card = (k) => typeof k === 'string' && /^v\d+$/.test(k)
  const scores = (s) => Array.isArray(s) && s.length === 6 && s.every(integer)
  if (
    !record(data) ||
    !Array.isArray(data.done) ||
    !data.done.every(lesson) ||
    !bag(data.seen, (x) => typeof x === 'boolean') ||
    !bag(data.daily, integer) ||
    !bag(data.reviews, (r) => record(r) && integer(r.box) && Number.isFinite(r.due)) ||
    !Array.isArray(data.log) ||
    !data.log.every(
      (e) =>
        record(e) &&
        integer(e.day) &&
        typeof e.ok === 'boolean' &&
        Number.isFinite(e.ms) &&
        typeof e.area === 'string' &&
        (e.kind == null || Object.hasOwn(rules, e.kind)) &&
        (e.k == null || card(e.k)) &&
        (e.lesson == null || lesson(e.lesson)),
    )
  )
    throw Error()
  if (
    data.mastery &&
    !bag(data.mastery, (x) => bag(x, (s) => typeof s === 'string' && /^[01-]+$/.test(s)))
  )
    throw Error()
  if (data.placedAt != null) data.placedAt = modules[data.placedAt]?.alias ?? data.placedAt
  if (data.activities && !bag(data.activities, (x) => bag(x, integer))) throw Error()
  if (
    data.history &&
    !bag(
      data.history,
      (h) =>
        record(h) &&
        integer(h.total) &&
        integer(h.wrong) &&
        Number.isFinite(h.last) &&
        (h.recent == null ||
          (Array.isArray(h.recent) &&
            h.recent.length <= confidenceWindow &&
            h.recent.every(
              (answer) =>
                Array.isArray(answer) &&
                answer.length === 2 &&
                Number.isFinite(answer[0]) &&
                typeof answer[1] === 'boolean',
            ))),
    )
  )
    throw Error()
  for (const key of ['accents', 'readBack', 'showLessonSentences'])
    if (data[key] != null && typeof data[key] !== 'boolean') throw Error()
  if (data.dailySize != null && !dailySizes.includes(data.dailySize)) throw Error()
  if (data.globalLimit != null && !sessionSizes.includes(data.globalLimit)) throw Error()
  if (data.size != null && !sessionSizes.includes(data.size)) throw Error()
  if (data.placedAt != null && !path.includes(data.placedAt)) delete data.placedAt
  if (data.testLength != null && data.testLength !== 60) throw Error()
  if (data.testScores && !scores(data.testScores)) throw Error()
  if (
    data.placement &&
    (!Array.isArray(data.placement) ||
      data.placement.length !== 6 ||
      !data.placement.every((x) => Array.isArray(x) && x.length === 2 && x.every(integer)))
  )
    throw Error()
  if (
    data.reviewBudget &&
    (!integer(data.reviewBudget.day) ||
      !Array.isArray(data.reviewBudget.used) ||
      !data.reviewBudget.used.every(
        (id) => card(id) || (typeof id === 'string' && /^(?:[vs]\d+|conj:[^|]+)\|[0-7]$/.test(id)),
      ))
  )
    throw Error()
  for (const key of ['best', 'exams']) if (data[key] && !bag(data[key], integer)) throw Error()
  if (data.completedOn && !bag(data.completedOn, integer)) throw Error()
  if (
    data.collapsedGuides != null &&
    (!Array.isArray(data.collapsedGuides) || !data.collapsedGuides.every((i) => path.includes(i)))
  )
    throw Error()
  if (data.picks && (!integer(data.picks.day) || !integer(data.picks.id) || !card(data.picks.k)))
    delete data.picks
  return Object.fromEntries(
    'seen reviews log done completedOn daily history size dailySize globalLimit accents readBack showLessonSentences best exams activities mastery tutorial placement placedAt testScores testLength packFilterVersion vocabularyVersion reviewBudget picks collapsedGuides'
      .split(' ')
      .filter((k) => Object.hasOwn(data, k))
      .map((k) => [k, data[k]]),
  )
}
async function loadProgress(input) {
  const file = input.files[0]
  if (!file) return
  const status = $('#importStatus')
  input.value = ''
  input.disabled = true
  status.textContent = 'Reading backup…'
  let next
  try {
    next = checkedProgress(await file.text())
  } catch {
    status.textContent = 'This file isn’t a valid Parlons backup. Your progress is unchanged.'
    input.disabled = false
    return
  }
  if (
    !confirm(
      'Replace progress in this browser with ' +
        next.done.length +
        ' completed lessons and ' +
        next.log.length +
        ' answers? Download your current progress first if you want to keep it.',
    )
  ) {
    status.textContent = 'Import cancelled. Your progress is unchanged.'
    input.disabled = false
    return
  }
  status.textContent = 'Saving ' + next.log.length.toLocaleString() + ' answers…'
  try {
    await Parlons.saveProgress(next, true, (written, total) => {
      status.textContent =
        written < total
          ? 'Saving answers… ' + Math.floor((100 * written) / total) + '%'
          : 'Finishing import…'
    })
  } catch {
    status.textContent = 'Your browser could not store this backup. Your progress is unchanged.'
    input.disabled = false
    return
  }
  openImportedProgress(next)
}

async function resetProgress(event) {
  if (
    !confirm(
      'Delete all Parlons progress in this browser? This removes your lessons, placement, scores, streak, settings and review history. This cannot be undone. Download a backup first if you want to keep them.',
    )
  )
    return
  event.currentTarget.disabled = true
  try {
    await Parlons.saveProgress({ seen: {}, reviews: {}, log: [], done: [], daily: {} }, true)
  } catch {
    $('#importStatus').textContent = 'Could not reset progress. Reload and try again.'
    return
  }
  try {
    localStorage.removeItem('parlons-course-v2')
  } catch {
    /* IndexedDB remains authoritative when local storage is restricted. */
  }
  location.replace(location.protocol === 'file:' ? 'app.html' : '/learn')
}

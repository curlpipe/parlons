// Keep the active selection stable across practice, retry and back.
let libraryGroup = 'All words',
  wordLevel = 'All levels',
  libraryQuery = '',
  wordCount = 50
const normalizeSearch = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/’/g, "'")
const matches = (query, ...values) =>
  values.some((v) => normalizeSearch(v).includes(normalizeSearch(query.trim())))
const options = (items, current) =>
  items.map((v) => `<option ${v === current ? 'selected' : ''}>${escapeText(v)}</option>`).join('')
const vocabularyKeys = keys.filter((k) => cards[k].kind === 'word')
const libraryKeys = vocabularyKeys
const verbIndices = new Map(Object.keys(verbs).map((v, n) => [v, n]))
const wordLesson = new Map(libraryKeys.map((k) => [k, cards[k].module]))
const wordBand = (k) => levels.indexOf(cards[k].level)
const levelBadge = (l) => (l < 0 ? '' : '<span class="cefr">' + levels[l] + '</span>')
const wordGroup = (c) => c.group
const lookupText = (s) =>
  normalizeSearch(s)
    .replace(/[-‐‑– …]+/g, '')
    .replace(/teeshirt/g, 'tshirt')
let searchIndex
function wordIndex() {
  return (searchIndex ??= libraryKeys.map((k) =>
    [
      cards[k].fr,
      cards[k].context || '',
      ...cards[k].en,
      modules[wordLesson.get(k)]?.title || '',
      unitOf(wordLesson.get(k))?.title || '',
    ].map(lookupText),
  ))
}
function library(restore = false) {
  if (!restore) libraryBack = origin()
  remember(() => library(true), '/library/words')
  view(
    previous('libraryBack()') +
      head('Word library', libraryKeys.length + ' entries · Search by French, English or context.') +
      `<div class="filters"><select aria-label="Word group" onchange="libraryGroup=this.value;wordCount=50;renderWords()">${options(['All words', 'Nouns', 'Adjectives', 'Adverbs', 'Verbs', 'Other'], libraryGroup)}</select>
 <select aria-label="Word level" onchange="wordLevel=this.value;wordCount=50;renderWords()">${options(['All levels', ...levels], wordLevel)}</select>
 <input type="search" aria-label="Find a word" placeholder="Search French or English" oninput="libraryQuery=this.value;wordCount=50;renderWords()"></div><section id="results"></section>`,
  )
  $('.filters input').value = libraryQuery
  renderWords()
}
function selection() {
  const term = lookupText(libraryQuery.trim())
  return libraryKeys.filter((k, index) => {
    const c = cards[k]
    return (
      (libraryGroup === 'All words' || wordGroup(c) === libraryGroup) &&
      (wordLevel === 'All levels' || levels[wordBand(k)] === wordLevel) &&
      (!term || wordIndex()[index].some((x) => x.includes(term)))
    )
  })
}
const keyIndex = new Map(keys.map((k, i) => [k, i]))
function accuracyBars(k) {
  let total = 0,
    wrong = 0
  for (const m of availableModes(cardItem(k))) {
    const h = db.history[cardId(k, m)]
    if (h) {
      total += h.total
      wrong += h.wrong
    }
  }
  const right = total - wrong
  const label = total
    ? right + ' of ' + total + ' correct (' + Math.round((100 * right) / total) + '%)'
    : 'No attempts yet'
  const count = total ? Math.ceil((5 * right) / total) : 0
  return `<span class="accuracyBars" role="img" title="${label}" aria-label="${label}">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= count ? 'filled' : ''}"></i>`).join('')}</span>`
}
function librarySource(i) {
  if (i == null) return ''
  const title = 'Unit ' + unitOf(i).number + ' · ' + modules[i].title
  return '<small class="librarySource">' + escapeText(title) + '</small>'
}
let wordObserver
function renderWords() {
  wordObserver?.disconnect()
  const words = selection()
  const results = $('#results')
  results.innerHTML = words.length
    ? `<p aria-live="polite">${words.length} words</p>${modeButtons(-2)}<article></article><button class="link">Load more words</button>`
    : '<p>No matches in this group.</p>'
  if (!words.length) return
  const more = results.lastElementChild
  const list = more.previousElementSibling
  let shown = 0
  function appendWords() {
    if (!more.isConnected) return
    wordCount = Math.min(words.length, shown ? shown + 50 : wordCount)
    list.insertAdjacentHTML(
      'beforeend',
      words
        .slice(shown, wordCount)
        .map((k) => {
          const c = cards[k],
            index = keyIndex.get(k)
          return `<div class="entry">${button(icon('Volume2', 17) + '<span class="sr">Listen</span>', 'readCard(' + index + ')', 'sound')}
 <div class="grow"><div class="wordHeading"><b>${escapeText(c.fr)}${c.gender ? ' (' + c.gender + ')' : ''}</b> ${levelBadge(wordBand(k))} ${accuracyBars(k)}</div><p>${escapeText(c.en.join(' · '))}</p>${librarySource(wordLesson.get(k))}</div>
 ${db.seen[k] ? icon('CircleCheck') : button(icon('Plus', 16) + 'Add', 'collect(keys[' + index + ']);save();renderWords()', 'link')}</div>`
        })
        .join(''),
    )
    shown = wordCount
    if (shown === words.length) {
      wordObserver.disconnect()
      more.remove()
    }
  }
  more.onclick = appendWords
  wordObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) appendWords()
    },
    { rootMargin: '400px' },
  )
  wordObserver.observe(more)
  appendWords()
}

let conjugationBack,
  verbSearch = '',
  tense = 'All tenses'
const verbMeanings = new Map()
for (const k of libraryKeys)
  if (cards[k].type === 'verb') {
    const { fr, en } = cards[k]
    verbMeanings.set(fr, [...new Set([...(verbMeanings.get(fr) || []), ...en])])
  }
function conjugate(i, restore = false) {
  if (!restore) {
    conjugationBack = origin()
    verbSearch = ''
    tense = 'All tenses'
  }
  remember(() => conjugate(i, true), i < 0 ? '/library/verbs' : '/lessons/' + i + '/verbs')
  view(
    previous('conjugationBack()') +
      head('Conjugation', i < 0 ? verbIndices.size + ' verbs' : escapeText(modules[i].title)) +
      '<div class="filters"><input aria-label="Find a verb" placeholder="Search French or English" oninput="verbSearch=this.value;renderVerbs(' +
      i +
      ')"><select aria-label="Tense" onchange="tense=this.value;renderVerbs(' +
      i +
      ')">' +
      options(['All tenses', ...tenseNames], tense) +
      '</select></div><section id="results"></section>',
  )
  $('.filters input').value = verbSearch
  renderVerbs(i)
}
function verbRows(i, verb) {
  const rows =
    i < 0
      ? tenseNames.map((tense) => ({ verb, tense }))
      : modules[i].assignments.filter((a) => a.verb === verb)
  return rows.filter((a) => tense === 'All tenses' || a.tense === tense)
}
function renderVerbs(i) {
  const list = (i < 0 ? [...verbIndices.keys()] : modules[i].verbs).filter(
    (v) =>
      matches(verbSearch, v, ...(verbMeanings.get(v) || [])) &&
      verbRows(i, v).some((a) => verbs[v]?.[a.tense === 'présent' ? 'present' : a.tense]),
  )
  const root = $('#results')
  root.innerHTML =
    '<p>' +
    list.length +
    ' verbs</p><article>' +
    list
      .map(
        (v) =>
          '<details><summary>' +
          escapeText(v + ' · ' + (verbMeanings.get(v) || []).join(', ')) +
          '</summary></details>',
      )
      .join('') +
    '</article>'
  root.querySelectorAll('details').forEach(
    (el, j) =>
      (el.ontoggle = () => {
        if (!el.open || el.childElementCount > 1) return
        for (const row of verbRows(i, list[j])) {
          const tasks = conjugated(row)
          if (!tasks.length) continue
          const section = document.createElement('section')
          section.innerHTML =
            '<h3>' +
            escapeText(row.tense) +
            '</h3>' +
            tasks.map((q) => '<button class="outline">' + escapeText(q.fr) + '</button>').join(' ') +
            ' <button class="link">Practise</button>'
          section
            .querySelectorAll('button')
            .forEach(
              (b, n) =>
                (b.onclick = () =>
                  n === tasks.length
                    ? run(tasks, 'Conjugation', () => conjugate(i, true))
                    : speak(tasks[n].fr)),
            )
          el.append(section)
        }
      }),
  )
}

// Synthetic strings stay out of the vocabulary library.
const ranges = [
  ['All numbers', 0, 1e12],
  ['0–99', 0, 99],
  ['0–999', 0, 999],
  ['60–99', 60, 99],
  ['100–999', 100, 999],
  ['1,000–9,999', 1000, 9999],
  ['10,000–99,999', 10000, 99999],
  ['100,000–1,000,000', 100000, 1000000],
  ['Years · 1900–2099', 1900, 2099],
  ['Millions', 1e6, 999999999],
  ['Billions to one trillion', 1e9, 1e12],
]
const integer = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1))
const smallNumbers = deck(1).map((k) => cards[k].fr)
const numberKeys = new Map([...deck(1), ...deck(20)].map((k) => [+cards[k].en[0], k]))
const numberId = (n, m) => (numberKeys.has(n) ? cardId(numberKeys.get(n), m) : 'number:' + m + ':' + n)
function frenchNumber(n, beforeMille = false) {
  if (n < 100) return n === 80 && beforeMille ? 'quatre-vingt' : smallNumbers[n]
  if (n >= 1e6) {
    const base = n >= 1e9 ? 1e9 : 1e6,
      count = Math.floor(n / base),
      rest = n % base
    return (
      frenchNumber(count) +
      ' ' +
      (base === 1e9 ? 'milliard' : 'million') +
      (count > 1 ? 's' : '') +
      (rest ? ' ' + frenchNumber(rest) : '')
    )
  }
  const unit = n >= 1000 ? 1000 : 100,
    q = Math.floor(n / unit),
    r = n % unit
  const prefix = q === 1 ? '' : frenchNumber(q, unit === 1000) + ' '
  const name = unit === 1000 ? 'mille' : 'cent' + (q > 1 && !r && !beforeMille ? 's' : '')
  return prefix + name + (r ? ' ' + frenchNumber(r) : '')
}
function randomNumber(index) {
  // Balance magnitudes so that smaller numbers still appear in a mixed round.
  const [, lo, hi] =
    index === 0 ? pick([ranges[1], ...ranges.slice(4, 8), ...ranges.slice(9)]) : ranges[index]
  return integer(lo, hi)
}
function numberPrompt(n, m) {
  const fr = frenchNumber(n),
    digits = String(n)
  return {
    m,
    fr,
    numberKey: numberKeys.get(n),
    id: numberId(n, m),
    area: 'Numbers · ' + modes[m],
    prompt: m === 0 ? fr : m === 1 ? '' : digits,
    answers: [m < 2 ? digits : fr],
    format: m < 2 ? 'digits' : 'french',
    hint: [
      'Answer in digits',
      'Listen and enter digits',
      'Spell the number in French',
      'Say the number in French',
    ][m],
  }
}
function numberRun(index, m) {
  const [, lo, hi] = ranges[index],
    used = new Set(),
    items = []
  const candidates = Object.keys(db.history)
    .filter((id) => id.startsWith('number:' + m + ':'))
    .map((id) => Number(id.split(':')[2]))
  for (const n of numberKeys.keys()) if (db.history[numberId(n, m)]) candidates.push(n)
  for (const n of priority(
    candidates.filter((n) => n >= lo && n <= hi),
    (n) => numberId(n, m),
  )) {
    if (items.length >= Math.floor(limit() / 3)) break
    const item = numberPrompt(n, m)
    if (weight(item.id) > 1) {
      items.push(item)
      used.add(n)
    }
  }
  while (items.length < Math.min(limit(), hi - lo + 1)) {
    const n = randomNumber(index)
    if (!used.has(n)) {
      used.add(n)
      items.push(numberPrompt(n, m))
    }
  }
  run(shuffle(items), ranges[index][0], drills)
}
function phonePrompt(m) {
  const parts = Array.from({ length: 5 }, (_, j) =>
    String(j ? integer(0, 99) : integer(1, 9)).padStart(2, '0'),
  )
  const sounds = parts.map((pair) =>
    Number(pair) < 10 ? 'zéro ' + frenchNumber(Number(pair)) : frenchNumber(Number(pair)),
  )
  const digits = parts.join(' ')
  return {
    m,
    parts: sounds,
    fr: sounds.join(', '),
    format: 'phone',
    answers: [digits],
    area: 'Phone numbers · ' + modes[m],
    prompt: m === 3 ? digits : '',
    hint:
      m === 3
        ? 'Say the five pairs aloud, including each leading zero.'
        : 'Enter all ten digits. Spaces are optional.',
  }
}
function letterPrompt(length) {
  const parts = Array.from({ length }, () => String.fromCharCode(integer(65, 90)))
  return {
    m: 1,
    parts,
    fr: parts.join(', '),
    answers: [parts.join('')],
    format: 'letters',
    area: 'Letter dictation',
    hint: 'Type the ' + length + ' letters in order.',
  }
}
function emailPrompt() {
  const first = pick(['luc', 'lou', 'marie', 'paul', 'louis', 'claire', 'rose', 'nina'])
  const last = pick(['roy', 'martin', 'dupont', 'petit', 'legrand', 'blanc'])
  const [symbol, name] = pick([
    ['.', 'point'],
    ['-', 'tiret'],
    ['_', 'tiret bas'],
  ])
  const parts = [first, name, last, 'arobase', 'exemple', 'point', 'effe', 'erre']
  return {
    m: 1,
    format: 'email',
    parts,
    fr: parts.join(', '),
    answers: [first + symbol + last + '@exemple.fr'],
    area: 'Email dictation',
    hint: 'Type the address, including punctuation. The domain is exemple.fr.',
  }
}
let rangeIndex = 2,
  streamLength = 6
function streamRun(type, m) {
  run(
    Array.from({ length: limit() }, () =>
      type === 'phone' ? phonePrompt(m) : letterPrompt(streamLength),
    ),
    type === 'phone' ? 'Phone numbers' : 'Letter dictation',
    drills,
  )
}
let drillsBack
function drills(restore = false) {
  if (!restore) drillsBack = origin()
  remember(() => drills(true), '/practice/listening')
  view(
    previous('drillsBack()') +
      head(
        'Listening & numbers',
        'Fresh examples each round. Use slow replay to hear each part clearly.',
      ) +
      sessionControl() +
      `<article><h3>${icon('Hash')} Random numbers</h3><p>Choose a range, then read, listen, write or speak.</p>
 <div class="filters"><select aria-label="Number range" onchange="rangeIndex=+this.value">${ranges.map(([name], i) => '<option value="' + i + '" ' + (i === rangeIndex ? 'selected' : '') + '>' + name + '</option>').join('')}</select></div>
 <div class="modes">${modes.map((s, m) => button(icon(symbols[m]) + s, 'numberRun(rangeIndex,' + m + ')', 'outline')).join('')}</div></article>
 <article><h3>${icon('Headphones')} Phone numbers</h3><p>French phone numbers are often read in pairs. For 06 04, say zéro six, zéro quatre.</p>
 ${button('Listen & type', "streamRun('phone',1)")} ${button('Say a number', "streamRun('phone',3)", 'outline')}</article>
 <article><h3>${icon('MessagesSquare')} Email dictation</h3><p>Listen for arobase (@), point (.), tiret (-) and tiret bas (_).</p>
 ${button('Practise email addresses', "run(Array.from({length:limit()},emailPrompt),'Email dictation',drills)")}</article>
 <article><h3>${icon('Languages')} Letter dictation</h3><p>Listen to a sequence of French letter names.</p>
 <div class="filters"><select aria-label="Stream length" onchange="streamLength=+this.value">${[3, 4, 6, 8, 10, 12, 16].map((n) => '<option value="' + n + '" ' + (streamLength === n ? 'selected' : '') + '>' + n + ' letters</option>').join('')}</select></div>
 ${button('Start dictation', "streamRun('letters',1)")}</article>`,
  )
}
let playback = 0
function sequence(parts, slow, after) {
  if (!window.speechSynthesis) {
    audioError()
    after?.()
    return
  }
  const token = ++playback
  speechSynthesis.cancel()
  function play(i) {
    if (token !== playback || i >= parts.length) return
    const u = new SpeechSynthesisUtterance(parts[i])
    u.lang = 'fr-FR'
    u.voice = speechSynthesis.getVoices().find((v) => v.lang === 'fr-FR') || null
    u.rate = slow ? 0.62 : 0.92
    u.onend = () => {
      if (token !== playback) return
      if (i + 1 === parts.length) after?.()
      else setTimeout(() => play(i + 1), slow ? 550 : 180)
    }
    u.onerror = () => {
      if (token === playback) {
        audioError()
        after?.()
      }
    }
    speechSynthesis.speak(u)
  }
  play(0)
}
function audioError() {
  if ($('#audioNote'))
    $('#audioNote').textContent = 'Audio unavailable. Check your French voice or reveal the answer.'
}

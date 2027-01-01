const verificationStorage = 'parlons.translationChecks.v1'
const localVerificationDefault = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
function readTranslationChecks() {
  try {
    const list = JSON.parse(localStorage.getItem(verificationStorage) || '[]')
    return Array.isArray(list)
      ? list
          .filter(
            (x) =>
              x &&
              typeof x.answer === 'string' &&
              typeof x.valid === 'boolean' &&
              typeof x.reason === 'string',
          )
          .map(({ model, ...entry }) => entry)
      : []
  } catch {
    return []
  }
}
function storeTranslationCheck(entry) {
  try {
    const entries = readTranslationChecks().filter((x) => !sameTranslation(x, entry))
    localStorage.setItem(verificationStorage, JSON.stringify([entry, ...entries].slice(0, 1000)))
    window.dispatchEvent(new Event('parlons:checks'))
    return true
  } catch {
    return false
  }
}
function sameTranslation(a, b) {
  return (
    a.id === b.id &&
    a.mode === b.mode &&
    a.source === b.source &&
    a.reference === b.reference &&
    a.answer === b.answer
  )
}
function exportTranslationChecks() {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(readTranslationChecks(), null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'parlons-translations-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function sentenceReview(q) {
  return (
    freeTranslation(q) &&
    !manualAudio(q) &&
    !q.format &&
    !q.context &&
    !q.scene &&
    translationKind(q) === 'sentence'
  )
}
function needsVerification(q, d, value) {
  return (
    !d.ok &&
    !d.quickRejected &&
    d.verdict === 'incorrect' &&
    sentenceReview(q) &&
    cards[q.phraseKey]?.type === 'sentence' &&
    (db.geminiChecks ?? localVerificationDefault) &&
    value.length <= 600 &&
    /\p{L}/u.test(value) &&
    norm(value) !== norm(q.prompt) &&
    !/(?:https?:\/\/|[\w.+-]+@[\w.-]+\.)/i.test(value)
  )
}
let verificationAfter = 0
async function verifyTranslation(q, value) {
  const entry = {
    id: q.phraseKey,
    mode: q.m,
    source: q.prompt,
    reference: q.answers[0],
    answer: value.trim().normalize('NFC').replace(/\s+/g, ' '),
  }
  const cached = readTranslationChecks().find((x) => sameTranslation(x, entry))
  if (cached && typeof cached.valid === 'boolean' && typeof cached.reason === 'string')
    return { ...cached, cached: true }
  let decision
  try {
    if (navigator.onLine === false || Date.now() < verificationAfter || location.protocol === 'file:')
      throw Error()
    verificationAfter = Date.now() + 4000
    const response = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
      signal: AbortSignal.timeout(9500),
    })
    if (!response.ok) {
      if (response.status === 400)
        return { valid: null, reason: 'This answer could not be submitted for review.' }
      const delay = Number(response.headers.get('Retry-After')) || (response.status === 503 ? 300 : 30)
      verificationAfter = Date.now() + Math.min(86400, delay) * 1000
      throw Error()
    }
    const result = await response.json()
    if (typeof result.valid !== 'boolean' || typeof result.reason !== 'string' || !result.reason.trim())
      throw Error()
    decision = {
      valid: result.valid,
      reason: result.reason,

      cached: result.cached === true,
    }
  } catch {
    decision = {
      valid: null,
      reason: 'Online check unavailable. Compare your answer with the course translation.',
    }
  }
  const record = { ...entry, ...decision, checkedAt: new Date().toISOString() }
  if (decision.valid !== null && !storeTranslationCheck(record))
    record.reason += ' This check could not be saved on this device.'
  return record
}

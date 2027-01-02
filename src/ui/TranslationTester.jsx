import { useState, useMemo } from 'react'

function SentenceTest({ id, mode }) {
  const [answer, setAnswer] = useState('')
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState(null)
  const q = phraseTask(id, mode)
  async function check(event) {
    event.preventDefault()
    const text = answer.trim()
    if (!text || pending) return
    const local = evaluateAnswer(q, text)
    const evidence = local.risk
    const risk = evidence
      ? [
          `QuickReject ${local.quickRejected ? 'blocked' : 'passed'} · ${evidence.score}/100 risk points · cutoff ${evidence.threshold}.`,
          evidence.fixed && 'A fixed rule sets the score to 100.',
          evidence.themeCredit && `Shared theme “${evidence.theme}” −${evidence.themeCredit}.`,
          evidence.topic && `Different lesson and unit topics +${evidence.topic}.`,
          evidence.role && evidence.role !== local.feedback && evidence.role,
        ]
          .filter(Boolean)
          .join(' ')
      : 'QuickReject initial screen passed. Local grading resolved the answer before risk scoring.'
    if (local.ok) {
      const exact = q.answers.some((a) => norm(a) === norm(text))
      setResult({
        valid: true,
        risk,
        source: exact ? 'Direct match' : 'Answer engine',
        reason: exact
          ? 'Your answer matches a course translation after normalising punctuation and case.'
          : 'The local grader recognised this as a valid alternative.',
        detail: 'Accepted locally. No LLM request.',
      })
      return
    }
    if (local.quickRejected) {
      const coverage = local.coverage
      setResult({
        valid: false,
        source: 'QuickReject',
        risk,
        reason: coverage
          ? `${coverage.unknown.length} of ${coverage.total} words were unfamiliar in the ${mode === 0 ? 'English' : 'French'} course data. ${coverage.reason}`
          : local.feedback,
        detail: coverage
          ? `Unrecognised words · ${[...new Set(coverage.unknown)].join(', ')}. The local grader found no match. No LLM request.`
          : local.afterGrading
            ? 'The local grader found no match. QuickReject stopped the LLM request.'
            : 'Stopped before local grading or LLM review.',
      })
      return
    }
    if (!needsVerification(q, local, text)) {
      const disabled = !(db.geminiChecks ?? localVerificationDefault)
      setResult({
        valid: local.spelling ? false : null,
        source: 'Answer engine',
        risk,
        reason: local.feedback || 'No local match.',
        detail: local.spelling
          ? 'Spelling errors are graded locally.'
          : disabled
            ? 'LLM verification is off in Settings.'
            : 'This answer is ineligible for LLM review.',
      })
      return
    }
    setPending(true)
    try {
      const check = await verifyTranslation(q, text)
      setResult({
        ...check,
        risk,
        source:
          check.valid === null
            ? 'LLM unavailable'
            : (check.valid ? 'LLM verified' : 'LLM') + (check.cached ? ' (cached)' : ''),
        detail: check.cached ? 'Reused a saved decision.' : 'The local grader found no match.',
      })
    } finally {
      setPending(false)
    }
  }
  return (
    <form onSubmit={check}>
      <p lang={mode === 0 ? 'fr' : 'en'}>
        <strong>{q.prompt}</strong>
      </p>
      <label>
        Your {mode === 0 ? 'English' : 'French'} translation
        <textarea
          rows={3}
          maxLength={600}
          required
          disabled={pending}
          value={answer}
          lang={mode === 0 ? 'en' : 'fr'}
          onChange={(e) => {
            setAnswer(e.target.value)
            setResult(null)
          }}
        />
      </label>
      <button className="btn" disabled={pending || !answer.trim()}>
        {pending ? 'Checking translation…' : 'Check translation'}
      </button>
      <div role="status">
        {result && (
          <>
            <p>
              <strong className={result.valid === null ? '' : result.valid ? 'good' : 'bad'}>
                {result.valid === null ? 'Unverified' : result.valid ? 'Accepted' : 'Not accepted'}
              </strong>{' '}
              · {result.source}
            </p>
            <p>{result.reason}</p>
            {result.risk && (
              <p>
                <small>{result.risk}</small>
              </p>
            )}
            <small>{result.detail}</small>
            <p>
              <strong>Course translation</strong> · {q.answers.join(' / ')}
            </p>
          </>
        )}
      </div>
    </form>
  )
}
function SentenceBrowser() {
  const [level, setLevel] = useState('A1')
  const [unit, setUnit] = useState('')
  const [lesson, setLesson] = useState('')
  const [selected, select] = useState('')
  const [mode, setMode] = useState(0)
  const sentences = useMemo(() => Object.keys(cards).filter((id) => cards[id].type === 'sentence'), [])
  const units = course.units.filter(
    (u) => u.level === ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(level) + 1,
  )
  const lessons = units
    .filter((u) => !unit || String(u.id) === unit)
    .flatMap((u) => [...u.core, ...u.extra])
  const allowed = new Set(lessons.map(String))
  const matches = sentences.filter(
    (id) => allowed.has(String(cards[id].module)) && (!lesson || String(cards[id].module) === lesson),
  )
  const id = matches.includes(selected) ? selected : matches[0]
  return (
    <div className="sentenceTester">
      <small>Try a translation without changing your progress.</small>
      <div className="sentenceFilters">
        <label>
          Level
          <select
            aria-label="Level"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value)
              setUnit('')
              setLesson('')
              select('')
            }}
          >
            {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Unit
          <select
            aria-label="Unit"
            value={unit}
            onChange={(e) => {
              setUnit(e.target.value)
              setLesson('')
              select('')
            }}
          >
            <option value="">All units</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Lesson
          <select
            aria-label="Lesson"
            value={lesson}
            onChange={(e) => {
              setLesson(e.target.value)
              select('')
            }}
          >
            <option value="">All lessons</option>
            {lessons.map((l) => (
              <option key={l} value={l}>
                {modules[l].title}
              </option>
            ))}
          </select>
        </label>
      </div>
      {id ? (
        <>
          <label>
            Course sentence
            <select
              aria-label="Course sentence"
              key={level + ':' + unit + ':' + lesson}
              value={id}
              onChange={(e) => select(e.target.value)}
            >
              {matches.map((k) => (
                <option key={k} value={k}>
                  {mode === 0 ? cards[k].fr : cards[k].en[0]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Translate into
            <select value={mode} onChange={(e) => setMode(+e.target.value)}>
              <option value={0}>English</option>
              <option value={2}>French</option>
            </select>
          </label>
          <SentenceTest key={id + ':' + mode} id={id} mode={mode} />
        </>
      ) : (
        <p>No matching sentences.</p>
      )}
    </div>
  )
}
export function TranslationTester() {
  const [ready, setReady] = useState(false)
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open && !ready) withPracticeContent(() => setReady(true))
      }}
    >
      <summary>Test a translation</summary>
      {ready ? <SentenceBrowser /> : <p>Loading sentences…</p>}
    </details>
  )
}

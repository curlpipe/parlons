import { useLayoutEffect, useRef, useState } from 'react'
import { Accents, Comparison, Cues } from './shared'

const columns = [
  ['fr', 'French', 'Fill in the French forms. Use Tab to move down the column.'],
  ['en', 'English', 'Translate each form, including the subject where applicable.'],
]
function pronoun(row) {
  return row.person ? subjectLabel(row.person, row.verb) : '—'
}
function CellFeedback({ result }) {
  if (!result) return null
  if (!result.reveal && !result.ok && result.value.trim())
    return <Comparison answer={result.value} course={result.expected} />
  return (
    <small className={result.reveal ? '' : result.ok ? 'good' : 'bad'}>
      {result.ok
        ? result.alternative
          ? '✓ Accepted · Course answer · ' + result.expected
          : '✓'
        : (result.reveal ? '' : '✗ ') + result.expected}
    </small>
  )
}
export function ConjiTable({ q }) {
  const [stage, setStage] = useState(0)
  const [results, setResults] = useState(() => q.rows.map(() => ({})))
  const [lastFrench, setLastFrench] = useState(0)
  const [message, setMessage] = useState('')
  const container = useRef(null)
  const columnStarted = useRef(start)
  const [id, label, hint] = columns[stage] || []
  useLayoutEffect(() => {
    container.current.querySelector(id ? '#' + id + '0' : '#feedback button')?.focus()
  }, [id])
  function check(form, reveal = false) {
    if (locked || !id) return
    const now = Date.now()
    const ms = (now - columnStarted.current) / q.rows.length
    const next = q.rows.map((row, index) => {
      const result = { ...results[index] }
      for (const [column] of columns.slice(stage, reveal ? columns.length : stage + 1)) {
        result[column] = {
          ...gradeTableCell(
            row,
            column,
            form.elements[column + index].value,
            result.fr?.subject,
            reveal,
          ),
          ms,
        }
      }
      return result
    })
    setResults(next)
    if (reveal || stage === 1) {
      setMessage(finishTable(q, next))
      setStage(2)
    } else {
      columnStarted.current = now
      setStage(1)
    }
  }
  return (
    <div className="session" ref={container}>
      <div className="between">
        <button className="link" onClick={() => back()}>
          Exit
        </button>
        <small>
          {pos + 1} / {queue.length}
        </small>
      </div>
      <article className="conji">
        <small>ConjiTable</small>
        <h2>
          {q.form.verb} · {tenseLabel(q.form.tense)}
        </h2>
        <p id="tableStep" aria-live="polite">
          {id ? stage + 1 + ' / 2 · ' + label + '. ' + hint : message}
        </p>
        <div id="tableCue">
          {results.some((result) => result.fr && !result.fr.reveal) && (
            <Cues
              items={[
                ['Meaning', cards[q.form.key].en[0]],
                ['English form', englishForm(q.form).label],
              ]}
            />
          )}
        </div>
        <form
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault()
            check(event.currentTarget)
          }}
        >
          <table>
            <thead>
              <tr>
                <th>Who</th>
                <th>French</th>
                <th>English</th>
              </tr>
            </thead>
            <tbody>
              {q.rows.map((row, index) => (
                <tr key={row.id}>
                  <th scope="row">{pronoun(row)}</th>
                  {columns.map(([column, language]) => (
                    <td key={column}>
                      <input
                        id={column + index}
                        name={column + index}
                        aria-label={language + ' · ' + pronoun(row)}
                        className={column === 'fr' && lastFrench === index ? 'lastFrench' : undefined}
                        onFocus={column === 'fr' ? () => setLastFrench(index) : undefined}
                        required
                        spellCheck={false}
                        disabled={id !== column}
                      />
                      <CellFeedback result={results[index][column]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {id === 'fr' && <Accents />}
          {id && (
            <div className="quizActions">
              <button className="btn" id="submitColumn">
                Check {label}
              </button>
              <button
                type="button"
                className="outline"
                onClick={(event) => check(event.currentTarget.form, true)}
              >
                Reveal table
              </button>
            </div>
          )}
        </form>
        <div id="feedback" aria-live="polite">
          {!id && (
            <button
              className="btn"
              onClick={() => {
                pos++
                showQuestion()
              }}
            >
              Continue
            </button>
          )}
        </div>
      </article>
    </div>
  )
}

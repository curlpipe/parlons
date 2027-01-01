import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Accents, Comparison, Cues, Icon, Meter } from './shared'

const initialSpeech = { status: 'idle', clip: null, comparing: false }
let speech = initialSpeech
const speechListeners = new Set()
const subscribeSpeech = (listener) => {
  speechListeners.add(listener)
  return () => speechListeners.delete(listener)
}
export function setSpeech(change) {
  speech = change ? { ...speech, ...change } : initialSpeech
  speechListeners.forEach((listener) => listener())
}
function SpeechInput() {
  const { status, clip, comparing } = useSyncExternalStore(subscribeSpeech, () => speech)
  return (
    <>
      <button className="btn" id="record" disabled={status === 'pending'} onClick={() => record()}>
        <Icon name={status === 'recording' ? 'Square' : 'Mic'} />
        {status === 'recording' ? 'Stop recording' : clip ? 'Record again' : 'Record'}
      </button>
      <div id="listen">
        {clip && (
          <>
            <p>Your recording</p>
            <audio controls src={clip} />
          </>
        )}
      </div>
      <div id="compare">
        {comparing ? (
          <>
            <button className="outline" onClick={() => compare()}>
              <Icon name="Volume2" />
              {clip ? 'Replay both' : 'Model audio'}
            </button>
            <p>How close was your pronunciation?</p>
            <div className="speechRatings">
              <button className="outline" onClick={() => grade(false)}>
                Missed it
              </button>
              <button className="btn" onClick={() => grade(true)}>
                Got it
              </button>
            </div>
          </>
        ) : (
          <button className="link" onClick={() => compare()}>
            Compare pronunciation
          </button>
        )}
      </div>
    </>
  )
}
function Tiles({ tiles }) {
  const [order, setOrder] = useState([])
  const container = useRef(null)
  useLayoutEffect(() => {
    container.current.querySelector('.unusedTile,.btn')?.focus()
  }, [order])
  return (
    <div ref={container} id="tiles">
      <div>
        {order.map((i) => (
          <button key={i} className="outline" onClick={() => setOrder(order.filter((n) => n !== i))}>
            {tiles[i]}
          </button>
        ))}
      </div>
      <hr />
      {tiles.map((word, i) =>
        order.includes(i) ? null : (
          <button key={i} className="outline unusedTile" onClick={() => setOrder([...order, i])}>
            {word}
          </button>
        ),
      )}
      {order.length === tiles.length && (
        <p>
          <button className="btn" onClick={() => submitAnswer(order.map((n) => tiles[n]).join(' '))}>
            Check answer
          </button>
        </p>
      )}
    </div>
  )
}
function Input({ q }) {
  if (q.m === 6) return <Tiles tiles={q.tiles} />
  if (q.m === 3) return <SpeechInput />
  if (q.choices)
    return q.choices.map((label, i) => (
      <button key={i} className="outline answerChoice" onClick={() => submitAnswer(label)}>
        <kbd>{i + 1}</kbd>
        {label}
      </button>
    ))
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submitAnswer(event.currentTarget.elements.answer.value)
      }}
    >
      <input
        id="answer"
        name="answer"
        aria-label="Your answer"
        placeholder="Your answer"
        autoComplete="off"
        spellCheck={false}
        required
      />
      {(q.m === 2 ||
        q.m === undefined ||
        (q.m === 1 && (q.english || q.phrase || q.form || cards[q.k]?.kind === 'word'))) && <Accents />}
      <button className="btn" aria-live="polite">
        Check answer
      </button>
    </form>
  )
}
function Feedback({ q, result }) {
  const { ok, feedback, answer, showDiff, meaning, displayed, review, advance } = result
  const alt = ok && showDiff
  const course = q.answers[0]
  return (
    <>
      <h2 className={'verdict ' + (ok ? 'good' : 'bad')}>
        {review ? 'Compare your translation' : feedback || (ok ? 'Correct!' : 'Keep practicing')}
      </h2>
      <small id="response">
        {alt ? (
          'Your answer accepted · ' + answer
        ) : showDiff ? (
          <Comparison answer={answer} course={course} />
        ) : answer && !ok ? (
          'Your answer · ' + answer
        ) : null}
      </small>
      <p>
        {alt ? (
          'Course answer · ' + course
        ) : showDiff ? (
          ''
        ) : (
          <>
            {q.fr && !q.scene && q.fr !== course && !q.english ? displayed + ' · ' : ''}
            {q.fr === course || (q.english && !q.scene) ? displayed : course}
          </>
        )}{' '}
        {q.fr && (
          <button className="sound" onClick={() => model()}>
            <Icon name="Volume2" />
            <span className="sr">Listen</span>
          </button>
        )}
      </p>
      <p id="english" hidden={!meaning}>
        {meaning}
      </p>
      {result.verification && (
        <p className="translationReason">
          <small role="status">
            {result.verification.valid !== null && (
              <strong>{result.verification.valid ? 'LLM verified' : 'LLM · Not accepted'} </strong>
            )}
            {result.verification.reason}
          </small>
        </p>
      )}
      {q.explain && <p>{q.explain}</p>}
      {review && <p>Same meaning and grammar? You can count your answer for this question.</p>}
      <button id="next" className="btn" onClick={() => advance(false)}>
        {review ? 'Mark incorrect' : 'Continue'} <Icon name="ArrowRight" />
      </button>
      {review && (
        <button id="acceptTranslation" className="outline" onClick={() => advance(true)}>
          My translation was valid
        </button>
      )}
    </>
  )
}
export function Practice({ q, result }) {
  return (
    <div className="session">
      <div className="between">
        <button className="link" onClick={() => back()}>
          <Icon name="X" />
          <span className="sr">Exit</span>
        </button>
        <b>{q.round || sessionTitle}</b>
        <small>
          {pos + 1}/{queue.length}
        </small>
      </div>
      <Meter ratio={pos / queue.length} />
      <article className={'quiz' + (q.scene ? ' dialogue' : '')}>
        <strong>
          <Icon name={symbols[q.m] || 'PenLine'} />
          {q.area}
        </strong>
        <p>{q.m === 7 ? 'Choose the noun’s gender' : q.hint}</p>
        <h1 lang="fr">
          {q.m === 1 ? (
            <button className="outline" onClick={() => model()}>
              <Icon name="Volume2" />
              Replay
            </button>
          ) : (
            q.prompt
          )}
        </h1>
        {q.m === 1 ? (
          <button className="link" onClick={() => model(true)}>
            Slower replay
          </button>
        ) : q.scene ? (
          <button className="link" onClick={() => model()}>
            <Icon name="Volume2" />
            Listen
          </button>
        ) : null}
        <small id="audioNote" />
        <Cues items={questionCues(q)} />
        <div id="controls" hidden={!!result}>
          {!result && (
            <>
              <Input q={q} />
              <div>
                <button className="link" onClick={() => grade(false, false)}>
                  Reveal answer
                </button>
              </div>
            </>
          )}
        </div>
        <div id="feedback" aria-live="polite">
          {result && <Feedback q={q} result={result} />}
        </div>
      </article>
    </div>
  )
}
export function Results({ message }) {
  return (
    <article className="quiz">
      <span className="badge c2">
        <Icon name="Trophy" />
      </span>
      <h1>
        {score} /{' '}
        {queue
          .slice(0, pos)
          .reduce((points, item) => points + (item.rows ? item.rows.length * 2 : 1), 0)}
      </h1>
      <p>{message}</p>
      {nextSession && (
        <button className="btn" onClick={() => nextSession()}>
          Continue practice
        </button>
      )}
      <button className="btn" onClick={() => (queue[0]?.exam != null ? go(0) : back())}>
        Done
      </button>
    </article>
  )
}

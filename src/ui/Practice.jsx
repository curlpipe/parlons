import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Accents, Comparison, Cues, Icon, Meter } from './shared'

const initialSpeech = { status: 'idle', clip: null, comparing: false, unavailable: false }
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
  const { status, clip, comparing, unavailable } = useSyncExternalStore(subscribeSpeech, () => speech)
  const devices = navigator.mediaDevices
  const [hasMic, setHasMic] = useState(!!devices?.getUserMedia && typeof MediaRecorder !== 'undefined')
  useEffect(() => {
    if (!devices?.getUserMedia || typeof MediaRecorder === 'undefined') return
    let mounted = true
    let permission
    async function check() {
      const inputs = await devices.enumerateDevices?.().catch(() => null)
      if (mounted) {
        setHasMic(
          permission?.state !== 'denied' && (!inputs || inputs.some((d) => d.kind === 'audioinput')),
        )
      }
    }
    async function watch() {
      permission = await navigator.permissions?.query({ name: 'microphone' }).catch(() => null)
      if (!mounted) return
      permission?.addEventListener('change', check)
      check()
    }
    watch()
    devices.addEventListener?.('devicechange', check)
    return () => {
      mounted = false
      permission?.removeEventListener('change', check)
      devices.removeEventListener?.('devicechange', check)
    }
  }, [devices])
  return (
    <>
      <div className="quizActions">
        {hasMic && !unavailable && (
          <button className="btn" id="record" disabled={status === 'pending'} onClick={() => record()}>
            <Icon name={status === 'recording' ? 'Square' : 'Mic'} />
            {status === 'recording' ? 'Stop recording' : clip ? 'Record again' : 'Record'}
          </button>
        )}
        <button
          className="outline"
          id="compareAudio"
          disabled={status === 'pending'}
          onClick={() => compare()}
        >
          <Icon name="AudioLines" />
          {comparing && clip ? 'Replay both' : 'Compare pronunciation'}
        </button>
      </div>
      <div id="listen">{clip && <audio aria-label="Your recording" controls src={clip} />}</div>
      {comparing && (
        <div id="compare">
          <p>How close was your pronunciation?</p>
          <div className="quizActions speechRatings">
            <button className="outline" onClick={() => grade(false)}>
              Missed it
            </button>
            <button className="btn" onClick={() => grade(true)}>
              Got it
            </button>
          </div>
        </div>
      )}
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
    return (
      <div className="quizActions answerChoices">
        {q.choices.map((label, i) => (
          <button key={i} className="outline answerChoice" onClick={() => submitAnswer(label)}>
            <kbd>{i + 1}</kbd>
            {label}
          </button>
        ))}
      </div>
    )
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
      <div className="quizActions">
        <button className="btn" aria-live="polite">
          Check answer
        </button>
        <Reveal />
      </div>
    </form>
  )
}
function Reveal() {
  return (
    <button type="button" className="outline" onClick={() => grade(false, false)}>
      Reveal answer
    </button>
  )
}
function Feedback({ q, result }) {
  const { ok, feedback, answer, showDiff, meaning, displayed, review, advance } = result
  const alt = ok && showDiff
  const course = q.answers[0]
  const correction = showDiff && !alt
  return (
    <>
      <h2 className={'verdict ' + (ok ? 'good' : 'bad')}>
        {review ? 'Compare your translation' : feedback || (ok ? 'Correct!' : 'Keep practicing')}
      </h2>
      {(showDiff || (answer && !ok)) && (
        <div id="response">
          {alt ? (
            'Accepted · ' + answer
          ) : showDiff ? (
            <Comparison
              answer={answer}
              course={course}
              lang={[0, 4].includes(q.m) && !q.reverse ? 'en' : 'fr'}
            />
          ) : (
            'Your answer · ' + answer
          )}
        </div>
      )}
      <div className="answerPair">
        {q.fr && (
          <p>
            {(!correction || displayed !== course) && <span lang="fr">{displayed}</span>}
            <button className="sound" onClick={() => model()} aria-label="Listen in French">
              <Icon name="Volume2" />
            </button>
          </p>
        )}
        {meaning && (!correction || meaning !== course) && (
          <p id="english" lang="en">
            {meaning}
          </p>
        )}
        {q.wordType && <small className="wordType">{q.wordType}</small>}
        {(!q.fr ||
          q.m === 7 ||
          q.format ||
          (!showDiff && !ok && q.answers[0] !== displayed && q.answers[0] !== meaning)) && (
          <p>{course}</p>
        )}
      </div>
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
      <div className="quizActions">
        <button id="next" className="btn" onClick={() => advance(false)}>
          {review ? 'Mark incorrect' : 'Continue'} <Icon name="ArrowRight" />
        </button>
        {review && (
          <button id="acceptTranslation" className="outline" onClick={() => advance(true)}>
            My translation was valid
          </button>
        )}
      </div>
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
      <article className={'quiz' + (q.scene ? ' dialogue' : '') + (result ? ' quizAnswered' : '')}>
        {!result && (
          <>
            <strong>
              <Icon name={symbols[q.m] || 'PenLine'} />
              {q.area}
            </strong>
            {q.hint && q.m !== 7 && <p>{q.hint}</p>}
            {q.m === 7 && <p>Choose the noun’s gender</p>}
            {q.m === 1 ? (
              <div className="quizActions listeningActions">
                <button className="outline" onClick={() => model()}>
                  <Icon name="Volume2" /> Replay
                </button>
                <button className="outline" onClick={() => model(true)}>
                  <Icon name="Clock" /> Slower replay
                </button>
              </div>
            ) : (
              <h1 lang={q.m === 2 || q.m === 6 || q.reverse ? 'en' : 'fr'}>{q.prompt}</h1>
            )}
            {q.wordType && ![1, 3, 7].includes(q.m) && <small className="wordType">{q.wordType}</small>}
            {q.scene && q.m !== 1 && (
              <button className="link" onClick={() => model()}>
                <Icon name="Volume2" /> Listen
              </button>
            )}
            <Cues items={questionCues(q)} />
          </>
        )}
        <div id="controls" hidden={!!result}>
          {!result && (
            <>
              <Input q={q} />
              {(q.choices || q.m === 6) && (
                <div className="quizActions">
                  <Reveal />
                </div>
              )}
            </>
          )}
        </div>
        <small id="audioNote" aria-live="polite" />
        <div id="feedback" aria-live="polite">
          {result && <Feedback q={q} result={result} />}
        </div>
      </article>
    </div>
  )
}
function Confetti({ level }) {
  const colors = level
    ? ['#ffe18a', '#ff9aab', '#b5a1ff', '#6ae1c3', '#82cfff']
    : ['#b5a1ff', '#6ae1c3', '#82cfff']
  return (
    <div className={level ? 'unlockConfetti levelConfetti' : 'unlockConfetti'} aria-hidden="true">
      {Array.from({ length: level ? 72 : 24 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 101) + '%',
            backgroundColor: colors[i % colors.length],
            animationDelay: (i % 13) * 0.045 + 's',
            '--drift': ((i * 9) % 31) - 15 + 'vw',
            '--spin': 270 + ((i * 13) % 720) + 'deg',
          }}
        />
      ))}
    </div>
  )
}
export function Results({ message, unlocked, newLevel, openLesson, done, retry }) {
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
      {unlocked != null && (
        <>
          <Confetti key={unlocked} level={newLevel} />
          <p className="unlockMessage">
            {newLevel ? levels[pathLevel(unlocked)] + ' unlocked' : 'New lesson unlocked'} ·{' '}
            {modules[unlocked].title}
          </p>
        </>
      )}
      {openLesson && (
        <button className="btn" onClick={openLesson}>
          <Icon name="BookOpen" /> Open lesson
        </button>
      )}
      <div className="quizActions">
        {nextSession && (
          <button className="outline" onClick={() => nextSession()}>
            Continue practice
          </button>
        )}
        {retry && (
          <button className="outline" onClick={retry}>
            <Icon name="RotateCcw" /> Practice missed questions
          </button>
        )}
        <button className="btn" onClick={done}>
          Done
        </button>
      </div>
    </article>
  )
}

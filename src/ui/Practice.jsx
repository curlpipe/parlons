import { useLayoutEffect, useRef, useState } from 'react'
import { Icon, Meter } from './shared'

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
  if (q.m === 3)
    return (
      <>
        <button className="btn" id="record" onClick={() => record()}>
          <Icon name="Mic" />
          Record
        </button>
        <div id="listen" />
        <div id="compare">
          <button className="link" onClick={() => compare()}>
            Compare pronunciation
          </button>
        </div>
      </>
    )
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
      {db.accents !== false &&
        (q.m === 2 ||
          q.m === undefined ||
          (q.m === 1 && (q.english || q.phrase || q.form || cards[q.k]?.kind === 'word'))) && (
          <div className="accents">
            {[...accentLetters].map((c) => (
              <button type="button" key={c} onClick={() => accent(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
      <button className="btn">Check answer</button>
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
          <span className="spelling">
            {comparisonLines(answer, course).map(({ label, parts, tag: Tag }) => (
              <span key={label}>
                <small>{label}</small>
                {parts.map(({ text, changed }, i) => (changed ? <Tag key={i}>{text}</Tag> : text))}
              </span>
            ))}
          </span>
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
  const cues = questionCues(q).filter(([, v]) => v)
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
        {!!cues.length && (
          <dl className="formCue">
            {cues.map(([label, v], i) => (
              <div key={i}>
                <dt>{label}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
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
        {score} / {pos}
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

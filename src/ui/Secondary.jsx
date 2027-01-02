import { Accents, Back, Cues, Icon, Meter, Sound } from './shared'

function DeckEntry({ fr, title = fr, en, item }) {
  const context = cards[item.k]?.context
  return (
    <div className="entry">
      <Sound text={fr} />
      <div className="grow">
        <b lang="fr">{title}</b>
        <p>{en}</p>
        {context && <small className="cardContext">{context}</small>}
      </div>
      <small>{reviewSummary(item)}</small>
    </div>
  )
}
export function Deck({ id, kind, items }) {
  const title = kind
    ? kind === 'letter'
      ? 'Alphabet'
      : 'Numbers'
    : id <= -10000
      ? packFor(id).title
      : id < 0
        ? 'Global deck'
        : 'Core vocabulary · ' + modules[id].title
  const reviews = due(new Set(items))
  const practiceLocked = id <= -10000 && !available(packFor(id).i)
  return (
    <>
      <Back onClick={() => deckBack()} />
      <h1>{title}</h1>
      <p>{items.length} cards</p>
      {items.length ? (
        <>
          {practiceLocked ? (
            <p>Unlock lesson {lessonNumber(packFor(id).i)} to practise this deck.</p>
          ) : (
            <div className="lessonActions">
              <button
                className="btn"
                onClick={() => mixedDeck(id, ['letter', 'number'].includes(kind) ? kind : '')}
              >
                Practise
                </button>
              {!!reviews.length && (
                <button className="btn" onClick={() => reviewDue(id)}>
                  Review due cards · {reviews.length}
                </button>
              )}
            </div>
          )}
          <article className="deckList">
            {items.map((key) => (
              <DeckEntry
                key={key}
                fr={cards[key].fr}
                title={nounLabel(cards[key])}
                en={cards[key].en.join(' · ')}
                item={cardItem(key)}
              />
            ))}
          </article>
        </>
      ) : (
        <article>
          Start a lesson or add today’s word to collect your first card.{' '}
          <button className="link" onClick={() => go(0)}>
            Go to Learn
          </button>
        </article>
      )}
    </>
  )
}
const globalLabels = {
  verb: 'Conjugations',
  word: 'Vocabulary',
  idiom: 'Idioms',
  sentence: 'Sentences',
  expression: 'Expressions',
}
export function GlobalDeck({ plan }) {
  const { entries, remaining } = plan
  return (
    <>
      <Back onClick={() => deckBack()} />
      <h1>Global deck</h1>
      <p>
        {entries.length} items · {remaining} of {globalLimit()} reviews left today
      </p>
      {entries.length ? (
        <>
          {!remaining && <p>Daily limit reached. More reviews tomorrow.</p>}
          {Object.entries(globalLabels).flatMap(([kind, label]) => {
            const items = entries.map(({ item }) => item).filter((item) => item.kind === kind)
            return items.length ? (
              <article className="deckList" key={kind}>
                <h2>{label}</h2>
                {items.map((item) => {
                  const card = cards[item.k]
                  const form = item.form
                  return (
                    <DeckEntry
                      key={item.id}
                      item={item}
                      fr={form ? form.fr : card.fr}
                      en={form ? englishForm(form).answers[0] : card.en.join(' · ')}
                    />
                  )
                })}
              </article>
            ) : (
              []
            )
          })}
        </>
      ) : (
        <article>Practise a lesson or save a word to start your collection.</article>
      )}
    </>
  )
}
export function Exam({ band }) {
  const best = db.exams?.[band]
  return (
    <>
      <Back onClick={() => go(0)} />
      <h1>{levels[band]} final exam</h1>
      <p>20 questions · 16 correct to pass</p>
      <article>
        <h3>Check your readiness</h3>
        <p>
          Translate words, transcribe audio, translate sentences and conjugate verbs. Revealing an answer
          scores zero. Finish all 20 questions to record a result.
        </p>
        {best != null && (
          <p>
            Best score {best}/20 · {examPassed(band) ? 'Passed' : 'Below the pass mark.'}
          </p>
        )}
        <button className="btn" onClick={() => startExam(band)}>
          Start exam
        </button>
      </article>
    </>
  )
}
function PlacementResult() {
  const counts = db.testLength === 60 ? totals : legacyTotals
  const id = recommendation(db.testScores)
  const band = pathLevel(id)
  return (
    <article>
      <h3>Suggested starting point · {levels[band]}</h3>
      <h2>{modules[id].title}</h2>
      <p>
        75% advances you to the next band. Partial scores help choose a unit within the first band below
        75%.
      </p>
      {db.testScores.map((value, i) => (
        <div key={levels[i]}>
          <div className="between">
            <b>{levels[i]}</b>
            <small>
              {value} / {counts[i]}
            </small>
          </div>
          <Meter ratio={value / counts[i]} />
        </div>
      ))}
      {available(id) ? (
        <>
          <p>Lessons through this point are unlocked. Only completed lessons count toward progress.</p>
          <button
            className="btn"
            onClick={() => {
              page = 0
              level = band
              lesson(id)
            }}
          >
            Start here <Icon name="ArrowRight" />
          </button>
        </>
      ) : (
        <>
          <p>Pass your current final exam before advancing.</p>
          <button className="btn" onClick={() => examHome(pendingExam())}>
            Go to exam
          </button>
        </>
      )}
    </article>
  )
}
export function Placement({ resultOnly }) {
  return (
    <>
      <Back onClick={() => go(page)} />
      {!resultOnly && (
        <>
          <h1>Find your starting level</h1>
          <p>60 questions · 10 per level from A1 to C2</p>
          <article>
            <h3>Vocabulary, listening, grammar, conjugation and sentences</h3>
            <p>
              Start easy and work up to advanced French. Use headphones for dictation and include accents
              when typing.
            </p>
            <p>
              <b>Please don’t guess.</b> Choose “Not sure” whenever you need to. Guessing can put you in
              lessons that are too difficult.
            </p>
            <p>
              This estimate unlocks lessons through your suggested starting point. Your completed lessons
              and previous access are safe.
            </p>
            <button className="btn" onClick={() => beginTest()}>
              Begin level test
            </button>
          </article>
        </>
      )}
      {db.testScores && <PlacementResult />}
    </>
  )
}
export function PlacementQuestion({ q, index, choices }) {
  return (
    <div className="session">
      <div className="between">
        <Back onClick={() => testHome()} />
        <b>Level test · {levels[q.l]}</b>
        <small>
          {index + 1} / {testItems.length}
        </small>
      </div>
      <Meter ratio={index / testItems.length} />
      <article className="quiz dialogue">
        <strong>{q.task}</strong>
        {q.listen ? (
          <div className="quizActions listeningActions">
            <button className="outline" onClick={() => speak(q.fr)}>
              <Icon name="Volume2" /> Replay
            </button>
            <button className="outline" onClick={() => speak(q.fr, undefined, true)}>
              <Icon name="Clock" /> Slower replay
            </button>
          </div>
        ) : (
          <h1>{q.prompt}</h1>
        )}
        <small id="audioNote" />
        <Cues items={questionCues(q)} />
        {choices ? (
          <div className="quizActions answerChoices">
            {choices.map((choice, n) => (
              <button
                key={choice}
                className="outline answerChoice"
                onClick={() => testAnswer(index, choice)}
              >
                <kbd>{n + 1}</kbd>
                {q.choices[choice]}
              </button>
            ))}
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const value = event.currentTarget.elements.answer.value.trim()
              if (value) testAnswer(index, evaluateAnswer(q, value).ok ? 0 : 1)
            }}
          >
            <input
              id="answer"
              name="answer"
              aria-label="Your answer"
              autoComplete="off"
              spellCheck={false}
              required
            />
            <Accents />
            <button className="btn">Submit</button>
          </form>
        )}
        <p>Unsure? Please don’t guess.</p>
        <button className="outline" onClick={() => testAnswer(index, -1)}>
          Not sure
        </button>
      </article>
    </div>
  )
}

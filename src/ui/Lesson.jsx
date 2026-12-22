import { Icon, Row, Meter, SessionSize, ExerciseContent } from './shared'

function Vocabulary({ id }) {
  const words = studyKeys(id)
  if (!words.length) return null
  function pack(title, items, deckId, n) {
    return (
      <Row
        key={deckId}
        title={title}
        subtitle={items.filter(practised).length + ' / ' + items.length + ' cards practised'}
        name="Layers"
        tone={n}
        onClick={() => openDeck(deckId)}
      />
    )
  }
  return (
    <div className="lessonWords">
      <h3>Vocabulary</h3>
      {lessonPacks.get(id).map((n) => pack(packCatalog[n].title, packCatalog[n].keys, packId(n), n))}
      {!isDrill(id) && pack('All vocabulary', words, id, 0)}
    </div>
  )
}
function Activities({ id }) {
  const list = activities(id),
    total = list.reduce((n, a) => n + a.total, 0)
  function activityRow(a, n) {
    const { attempted, right } = result(id, a),
      done = activityPassed(id, a.id)
    const tip =
      done && !attempted
        ? 'Previously completed'
        : (done ? 'Complete · ' : '') +
          attempted +
          ' / ' +
          a.total +
          ' answered' +
          (attempted ? ' · ' + Math.floor((100 * right) / attempted) + '% correct' : '')
    return (
      <Row
        key={a.id}
        title={a.phrase ? 'Phrases · ' + a.title : a.title}
        subtitle={tip}
        name={done ? 'CircleCheck' : a.icon}
        tone={n}
        onClick={() => startActivity(id, a.id)}
      />
    )
  }
  return (
    <>
      <article className="lessonRun">
        <h3>Practise the whole lesson</h3>
        <p>
          All {list.length} activities in order · {total} questions. This session ignores your usual card
          limit. Each answer saves your progress.
        </p>
        <button className="btn" onClick={() => wholeLesson(id)}>
          Start full lesson
        </button>
      </article>
      <article className="cultureCard">
        <ExerciseContent html={culturalNote(id)} />
      </article>
      <ExerciseContent key={id} html={workedGuide(id)} />
      <article className="activityPanel">
        <div className="between">
          <h3>{finished(id) ? 'Lesson complete' : 'Lesson activities'}</h3>
          <small>{activityCount(id)}</small>
        </div>
        <Meter ratio={activityRatio(id)} />
        <Vocabulary id={id} />
        {phraseKeys(id).length > 0 && (
          <section className="lessonPhrases">
            <h3>Phrases</h3>
            <details>
              <summary>Listen and read · {phraseKeys(id).length} expressions</summary>
              {phraseKeys(id).map((k) => (
                <div className="example" key={k}>
                  <button
                    className="sound"
                    aria-label={'Listen to ' + cards[k].fr}
                    onClick={() => speak(cards[k].fr)}
                  >
                    <Icon name="Volume2" />
                  </button>
                  <div>
                    <b lang="fr">{cards[k].fr}</b>
                    <small>{cards[k].en[0]}</small>
                  </div>
                </div>
              ))}
            </details>
            {list.filter((a) => a.phrase).map(activityRow)}
          </section>
        )}
        {modules[id].idiomIds && (
          <details className="lessonPhrases lessonIdioms">
            <summary>Idioms in context · {modules[id].idiomIds.length}</summary>
            {modules[id].idiomIds.map((j) => (
              <div className="example" key={j}>
                <div className="grow">
                  <b lang="fr">{idioms[j][0]}</b>
                  <small>{idioms[j][1]}</small>
                </div>
                <button
                  className="link"
                  onClick={() => run(idiomItems(j), 'Idiom practice', () => lesson(id))}
                >
                  Practise
                </button>
              </div>
            ))}
          </details>
        )}
        <h3 className="skillsHeading">Practise the skills</h3>
        <p>
          Answer every item and get at least 80% right in each activity. Your latest answer counts.
          Resume across sessions or in daily practice.
        </p>
        {list.filter((a) => !a.phrase).map(activityRow)}
      </article>
    </>
  )
}
export function Lesson({ id }) {
  const m = modules[id],
    unit = unitOf(id),
    conversation = modules[m.dialogue]
  const links = [
    ['Activities', 'activityPanel'],
    ['Francophonie', 'cultureCard'],
    ['Grammar', 'guide'],
    ...(studyKeys(id).length ? [['Vocabulary', 'lessonWords']] : []),
    ...(phraseKeys(id).length ? [['Phrases', 'lessonPhrases']] : []),
    ...(m.idiomIds ? [['Idioms', 'lessonIdioms']] : []),
  ]
  if (conversation) links.push(['Conversation', 'conversationCard'])
  return (
    <>
      <button className="link" onClick={() => returnToPath(id)}>
        <Icon name="ArrowLeft" size={17} />
        Back
      </button>
      <div className="lessonLinks" role="group" aria-label="Adjacent lessons">
        {[-1, 1].map((step) => {
          const next = path[path.indexOf(id) + step]
          if (next == null) return null
          const locked = !available(next)
          return (
            <button
              key={step}
              className="outline"
              disabled={locked}
              onClick={() => lesson(next)}
              title={
                locked ? 'Complete the current lesson or level exam to unlock' : modules[next].title
              }
            >
              {step < 0 ? '← Previous lesson' : 'Next lesson →'}
              {locked ? ' (locked)' : ''}
            </button>
          )
        })}
      </div>
      <h1>{m.title}</h1>
      <p>
        {levels[unit.level - 1]} · {unit.title} · Lesson {unit.core.indexOf(id) + 1} of{' '}
        {unit.core.length}
      </p>
      <div className="lessonLinks" role="group" aria-label="Jump to lesson section">
        {links.map(([label, target]) => (
          <button key={target} className="outline" onClick={() => jumpToLessonSection(target)}>
            {label}
          </button>
        ))}
      </div>
      <Activities id={id} />
      {conversation && (
        <article className="conversationCard">
          <h3>
            <Icon name="MessagesSquare" />
            Conversation
          </h3>
          <p lang="fr" id="speech">
            {conversation.text}
          </p>
          <button className="outline" onClick={() => speak(conversation.text)}>
            <Icon name="Volume2" />
            Listen
          </button>
        </article>
      )}
      <details className="morePractice">
        <summary>Study tools & session length</summary>
        <SessionSize />
        {studyKeys(id).length > 0 && (
          <div className="modes">
            {modes.map((label, index) => (
              <button key={label} className="outline" onClick={() => skill(id, index, '')}>
                <Icon name={symbols[index]} />
                {label}
              </button>
            ))}
          </div>
        )}
        <ExerciseContent className="list" html={games(id)} />
        <ExerciseContent html={sentenceLinks(id)} />
      </details>
    </>
  )
}

import { Icon, Row, Meter, SessionSize, ExerciseContent } from './shared'

function Vocabulary({ id }) {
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
      {packCatalog.map((p, n) => p.i === id && pack(p.title, p.keys, packId(n), n))}
      {pack('Vocabulary deck', studyKeys(id), id, 0)}
    </div>
  )
}
function Activities({ id }) {
  const list = activities(id),
    total = list.reduce((n, a) => n + a.total, 0)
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
      <article className="activityPanel">
        <div className="between">
          <h3>{finished(id) ? 'Lesson complete' : 'Lesson activities'}</h3>
          <small>{activityCount(id)}</small>
        </div>
        <Meter ratio={activityRatio(id)} />
        <Vocabulary id={id} />
        <h3>Practise the skills</h3>
        <p>
          Answer every item and get at least 80% right in each activity. Your latest answer counts.
          Resume across sessions or in daily practice.
        </p>
        {list.map((a, n) => {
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
              title={a.title}
              subtitle={tip}
              name={done ? 'CircleCheck' : a.icon}
              tone={n}
              onClick={() => startActivity(id, a.id)}
            />
          )
        })}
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
    ['Grammar', 'guide'],
    ['Culture', 'cultureCard'],
    ['Vocabulary', 'lessonWords'],
  ]
  if (conversation) links.push(['Conversation', 'conversationCard'])
  return (
    <>
      <button className="link" onClick={() => returnToPath(id)}>
        <Icon name="ArrowLeft" size={17} />
        Back
      </button>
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
      <ExerciseContent html={workedGuide(id)} />
      <article className="cultureCard">
        <ExerciseContent html={culturalNote(id)} />
      </article>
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
        <div className="modes">
          {modes.map((label, index) => (
            <button key={label} className="outline" onClick={() => skill(id, index, '')}>
              <Icon name={symbols[index]} />
              {label}
            </button>
          ))}
        </div>
        <ExerciseContent className="list" html={games(id)} />
        <ExerciseContent html={sentenceLinks(id)} />
      </details>
    </>
  )
}

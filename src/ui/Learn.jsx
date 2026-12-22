import { useState } from 'react'
import { Icon, Meter, Row } from './shared'

function LevelTabs() {
  return (
    <div className="levelTabs" role="group" aria-label="Course levels">
      {levels.map((name, l) => {
        const { locked, done, total } = levelProgress(l)
        return (
          <button
            key={name}
            className={level === l ? 'selected' : ''}
            aria-pressed={level === l}
            disabled={locked}
            onClick={() => {
              level = l
              home()
            }}
          >
            <b>
              {name}
              {locked ? (
                <Icon name="Lock" size={14} />
              ) : (
                examPassed(l) && <Icon name="CircleCheck" size={14} />
              )}
            </b>
            <small>
              {locked
                ? 'Locked'
                : examPassed(l)
                  ? 'Passed'
                  : pendingExam() === l
                    ? 'Exam due'
                    : done + ' / ' + total}
            </small>
          </button>
        )
      })}
    </div>
  )
}

function Unit({ unit: u, index }) {
  const target = nextLesson(u),
    locked = !available(target),
    done = u.core.filter(finished).length
  const [open, setOpen] = useState(!locked && expandedUnits.has(u.id))
  function toggle() {
    if (open) expandedUnits.delete(u.id)
    else expandedUnits.add(u.id)
    setOpen(!open)
  }
  return (
    <section className="unit">
      <Row
        title={u.title}
        subtitle={'Unit ' + (index + 1) + ' · ' + done + ' / ' + u.core.length + ' lessons'}
        name={modules[u.id].icon}
        tone={index}
        onClick={toggle}
        aria-expanded={open}
        aria-controls={'unit-' + u.id}
        locked={locked}
        done={done === u.core.length}
        ratio={done / u.core.length}
        current={target === currentLesson() && !finished(target)}
      />
      <div className="branch" id={'unit-' + u.id} hidden={!open}>
        {open && (
          <>
            {u.core.map((i, n) => (
              <Row
                key={i}
                title={
                  modules[i].title +
                  (reviewLesson(pathLevel(i)) === i ? ' · Preposition Buster review' : '')
                }
                subtitle={'Lesson ' + (n + 1) + ' · ' + activityCount(i) + ' · ' + lessonStatus(i).desc}
                name={modules[i].icon}
                tone={n}
                onClick={() => enterLesson(i)}
                locked={!available(i)}
                done={finished(i)}
                ratio={activityRatio(i)}
                current={i === currentLesson() && !finished(i)}
              />
            ))}
            <Row
              title="Unit deck"
              subtitle={unitCards(u.id).length + ' unlocked cards · All skills'}
              name="Layers"
              tone={1}
              onClick={() => openDeck(-100 - u.id)}
            />
          </>
        )}
      </div>
    </section>
  )
}
function DailyCard({ title, name, fr, en, gender, index, children }) {
  return (
    <article className={'daily c' + (index + 1)}>
      <h3>
        <Icon name={name} />
        {title}
      </h3>
      <div className="between">
        <h2 lang="fr" id={'fr' + index}>
          <span>{fr}</span>
          {gender ? ' (' + gender + ')' : ''}
        </h2>
        <button className="sound" aria-label="Listen" onClick={() => speak(fr)}>
          <Icon name="Volume2" size={19} />
        </button>
      </div>
      <div className="meaning">{en}</div>
      {gender && <small>{gender === 'm' ? 'Masculine' : 'Feminine'} noun</small>}
      <div className="bottom">{children}</div>
    </article>
  )
}
function Rail({ k, id }) {
  const w = cards[k],
    [fr, en] = idioms[id]
  return (
    <section className="rail">
      <DailyCard
        title="Word of the day"
        name="BookMarked"
        fr={w.fr}
        en={w.en[0]}
        index={0}
        gender={w.gender}
      >
        <button className="link" onClick={() => run([{ k, m: 2 }], 'Word of the day', home)}>
          Practice writing
        </button>
        {db.seen[k] ? (
          <button className="link" onClick={decks}>
            <Icon name="Check" size={17} />
            In global deck
          </button>
        ) : (
          <button
            className="link"
            onClick={() => {
              collect(k)
              save()
              home()
            }}
          >
            <Icon name="Plus" size={17} />
            Add to deck
          </button>
        )}
      </DailyCard>
      <DailyCard title="Idiom of the day" name="MessagesSquare" fr={fr} en={en} index={1}>
        <button className="link" onClick={() => idiom(id)}>
          <Icon name="PenLine" size={16} />
          Practise in context
        </button>
      </DailyCard>
      <article>
        <h3>
          <Icon name="Layers" />
          Global deck
        </h3>
        <p>
          {globalKeys().length} cards · {due().length} reviews ready
        </p>
        <button className="link" onClick={() => openDeck(-1)}>
          Review cards <Icon name="ArrowRight" size={16} />
        </button>
      </article>
    </section>
  )
}

export function Learn({ picks }) {
  const { done, total } = levelProgress(level),
    exam = pendingExam(),
    label = levels[activeLevel()]
  const best = db.exams?.[level]
  return (
    <>
      <header>
        <div>
          <h1>Bonjour ! 👋</h1>
          <p>Ready for a little French?</p>
        </div>
        <div className="streak">
          <Icon name="Flame" />
          {streak()} day streak
        </div>
      </header>
      <div className="grid">
        <section>
          <article className="hero">
            <strong>
              <Icon name="Sparkles" size={16} /> DAILY PRACTICE
            </strong>
            <h2>{db.daily[day()] ? 'Encore une fois ?' : 'Let’s practice!'}</h2>
            <div>Up to 200 questions · {label}</div>
            <button className="dark" onClick={() => dailyRun()}>
              {db.daily[day()] ? 'Practice again' : 'Start practice'}
              <Icon name="ArrowRight" size={18} />
            </button>
          </article>
          <div className="between path">
            <h2>Learning path</h2>
            <button
              className="link"
              onClick={() => (exam >= 0 ? examHome(exam) : lesson(currentLesson()))}
            >
              {exam >= 0 ? (
                'Take ' + label + ' exam'
              ) : (
                <>
                  Resume {label}
                  <Icon name="ArrowRight" size={16} />
                </>
              )}
            </button>
          </div>
          <LevelTabs />
          <Row
            name="GraduationCap"
            title="Level test"
            subtitle={
              db.testScores
                ? 'Suggested start · ' + levels[pathLevel(recommendation(db.testScores))]
                : 'Unlock later lessons · 60 questions'
            }
            tone={0}
            onClick={testHome}
          />
          <div className="between progress">
            <span>
              {
                ['Beginner', 'Elementary', 'Intermediate', 'Upper intermediate', 'Advanced', 'Mastery'][
                  level
                ]
              }
            </span>
            <small>
              {done} / {total} lessons
            </small>
          </div>
          <Meter ratio={done / total} />
          <div className="list">
            {units
              .filter((u) => u.level === level + 1)
              .map((u, n) => (
                <Unit key={u.id} unit={u} index={n} />
              ))}
            <Row
              title={levels[level] + ' final exam'}
              subtitle={'20 questions · Pass with 16' + (best != null ? ' · Best ' + best + '/20' : '')}
              name="GraduationCap"
              tone={4}
              onClick={() => examHome(level)}
              locked={!examReady(level)}
              done={examPassed(level)}
              ratio={(best || 0) / 20}
              current={pendingExam() === level}
            />
          </div>
        </section>
        <Rail {...picks} />
      </div>
    </>
  )
}

import { useLayoutEffect, useRef, useState } from 'react'
import { AudioText, LessonMarkdown } from './LessonMarkdown'
import { Icon, Row } from './shared'
const lessonIcons = {
  word: 'Layers',
  verb: 'Languages',
  idiom: 'Quote',
  sentence: 'MessagesSquare',
  expression: 'MessageCircle',
}
function activityOrder(rows) {
  if (rows.length < 3 || rows.length % 2 === 0) return rows
  // Give the widest title the extra space when the cards wrap into pairs.
  const widest = rows.reduce((longest, row) =>
    row.title.length >= longest.title.length ? row : longest,
  )
  return [...rows.filter((row) => row !== widest), widest]
}
function activityColumns(widths, available, gap) {
  const layouts = [{ cost: 0, columns: [] }]
  for (let end = 1; end <= widths.length; end++) {
    let best = { cost: Infinity }
    for (let count = 1; count <= Math.min(4, end); count++) {
      const start = end - count
      const width = (available - gap * (count - 1)) / count
      if (count > 1 && widths.slice(start, end).some((needed) => needed > width + 0.5)) continue
      const previous = layouts[start]
      const cost = previous.cost + 1 + (count === 1 ? 0.75 : 0) + count ** 2 / 100
      if (cost < best.cost) best = { cost, columns: [...previous.columns, ...Array(count).fill(count)] }
    }
    layouts.push(best)
  }
  return layouts.at(-1).columns
}
function ActivityGroup({ title, className, rows, id }) {
  const section = useRef(null)
  const [columns, setColumns] = useState([])
  useLayoutEffect(() => {
    const element = section.current
    function layout() {
      const available = element.getBoundingClientRect().width
      const gap = parseFloat(getComputedStyle(element).columnGap)
      element.classList.add('measureActivities')
      const widths = [...element.querySelectorAll('.row')].map(
        (card) => card.getBoundingClientRect().width,
      )
      element.classList.remove('measureActivities')
      const next = activityColumns(widths, available, gap)
      setColumns((current) => (current.join() === next.join() ? current : next))
    }
    layout()
    const observer = new ResizeObserver(layout)
    observer.observe(element)
    return () => observer.disconnect()
  }, [id, rows.length])
  return (
    <section className={className} ref={section}>
      {title && <h3>{title}</h3>}
      {activityOrder(rows).map((a, n) => (
        <Row
          key={a.title}
          style={{ gridColumn: 'span ' + 12 / (columns[n] || 1) }}
          data-tour={a.optional ? undefined : a.kind}
          title={a.title}
          subtitle={
            a.total +
            (a.kind === 'verb' ? ' form' : ' item') +
            (a.total === 1 ? '' : 's') +
            ' · ' +
            Math.floor(result(id, a).ratio * 100) +
            '% mastered'
          }
          name={lessonIcons[a.kind]}
          tone={a.kind === 'word' ? n : Object.keys(lessonIcons).indexOf(a.kind)}
          onClick={() => practise([a], a.title)}
        />
      ))}
    </section>
  )
}
function Activities({ id }) {
  const groups = activities(id)
  const extras = groups.filter((a) => a.optional)
  return (
    <article className="activityPanel">
      <h2>Lesson activities</h2>
      {[
        ['Vocabulary packs', 'lessonWords', groups.filter((a) => a.kind === 'word' && !a.optional)],
        ['Other activities', 'lessonPart', groups.filter((a) => a.kind !== 'word')],
      ].map(([title, className, rows]) =>
        rows.length ? <ActivityGroup key={title} {...{ title, className, rows, id }} /> : null,
      )}
      {extras.length > 0 && (
        <details className="optionalVocabulary">
          <summary>Optional vocabulary · {extras.reduce((n, a) => n + a.total, 0)} words</summary>
          <p>Explore these packs at your own pace. Core activities unlock the next lesson.</p>
          <ActivityGroup className="lessonExtra" rows={extras} id={id} />
        </details>
      )}
    </article>
  )
}
function Examples({ m, type, label, section }) {
  const rows = m.phrases.filter((k) => cards[k].type === type)
  return (
    rows.length > 0 && (
      <section className={'lessonPhrases ' + section}>
        <h2>
          <Icon name={lessonIcons[type]} /> {label} · {rows.length}
        </h2>
        {rows.map((k) => {
          const c = cards[k]
          return (
            <div key={k} className="example">
              <div>
                <AudioText text={c.fr} />
                <small>{c.en[0]}</small>
                {c.context && <small className="cardContext">{c.context}</small>}
                {c.explanation && <LessonMarkdown text={c.explanation} />}
              </div>
            </div>
          )
        })}
      </section>
    )
  )
}
function Reading({ m }) {
  return (
    <>
      <article className="guide">
        <section className="grammarNotes lessonReading">
          <h2>
            <Icon name="PenLine" /> Lesson notes
          </h2>
          <LessonMarkdown text={m.notes || ''} />
        </section>
        {m.culture && (
          <section className="cultureCard lessonReading">
            <h2>
              <svg aria-hidden="true" width="26" height="22" viewBox="0 0 26 22">
                <rect y="2" width="26" height="18" rx="3" fill="#fff" />
                <path fill="#426cff" d="M3 2H9V20H3Q0 20 0 17V5Q0 2 3 2" />
                <path fill="#ff5265" d="M17 2H23Q26 2 26 5V17Q26 20 23 20H17Z" />
              </svg>{' '}
              Francophonie
            </h2>
            <LessonMarkdown text={m.culture} />
          </section>
        )}
        <Examples m={m} type="expression" section="expressions" label="Expressions" />
        {!!m.assignments.length && (
          <section className="verbList">
            <h2>
              <Icon name="Languages" /> Verbs to conjugate · {m.verbs.length}
            </h2>
            {m.assignments.map((a) => (
              <section key={a.key + a.tense}>
                <h3>
                  {a.verb} · {a.tense}
                </h3>
                <small>{cards[a.key].en.join(' · ')}</small>
                <table aria-label={a.verb + ' · ' + a.tense}>
                  <tbody>
                    {conjugated(a).map((q) => (
                      <tr key={q.id}>
                        <th scope="row" lang="fr">
                          {q.fr.slice(0, -q.answer.length).trim() || q.person || 'Form'}
                        </th>
                        <td>
                          <button
                            className="link spokenExample"
                            lang="fr"
                            aria-label={'Listen to ' + q.fr}
                            onClick={() => speak(q.fr)}
                          >
                            {q.answer} <Icon name="Volume2" size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ))}
          </section>
        )}
        <Examples m={m} type="idiom" section="lessonIdioms" label="Idioms" />
        {db.showLessonSentences && (
          <Examples m={m} type="sentence" section="lessonSentences" label="Sentences" />
        )}
      </article>
    </>
  )
}
export function Lesson({ id }) {
  const m = modules[id],
    unit = unitOf(id)
  return (
    <>
      <button className="link" onClick={() => returnToPath(id)}>
        <Icon name="ArrowLeft" size={17} />
        Back
      </button>
      <h1>{m.title}</h1>
      <p>
        {levels[unit.level - 1]} · Lesson {lessonNumber(id)}
      </p>
      <div className="lessonActions">
        <button className="btn" onClick={() => wholeLesson(id)}>
          <Icon name="Play" size={17} />
          Start session
        </button>{' '}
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
                {locked && <Icon name="Lock" size={16} />}
              </button>
            )
          })}
        </div>
      </div>
      <Activities id={id} />
      <Reading m={m} />
    </>
  )
}

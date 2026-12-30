import { useLayoutEffect, useRef, useState } from 'react'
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
      const widths = [...element.querySelectorAll('.row')].map((card) => card.getBoundingClientRect().width)
      element.classList.remove('measureActivities')
      const next = activityColumns(widths, available, gap)
      setColumns((current) => current.join() === next.join() ? current : next)
    }
    layout()
    const observer = new ResizeObserver(layout)
    observer.observe(element)
    return () => observer.disconnect()
  }, [id, rows.length])
  return (
    <section className={className} ref={section}>
      <h3>{title}</h3>
      {activityOrder(rows).map((a, n) => (
        <Row
          key={a.title}
          style={{ gridColumn: 'span ' + 12 / (columns[n] || 1) }}
          data-tour={a.kind}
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
  return (
    <article className="activityPanel">
      <h2>Lesson activities</h2>
      {[
        ['Vocabulary packs', 'lessonWords', groups.filter((a) => a.kind === 'word')],
        ['Other activities', 'lessonPart', groups.filter((a) => a.kind !== 'word')],
      ].map(([title, className, rows]) =>
        rows.length ? <ActivityGroup key={title} {...{ title, className, rows, id }} /> : null,
      )}
    </article>
  )
}
function AudioText({ text }) {
  return (
    <button
      className="link spokenExample"
      lang="fr"
      aria-label={'Listen to ' + text}
      onClick={() => speak(text)}
    >
      {text} <Icon name="Volume2" size={15} />
    </button>
  )
}
function inline(line) {
  return line
    .split(/(<https:\/\/[^>]+>|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]|"[^"]+"(?=\s*\("))/g)
    .map((part, i) => {
      if (part.startsWith('<https:'))
        return (
          <a key={i} href={part.slice(1, -1)} target="_blank" rel="noopener noreferrer">
            Watch on YouTube ↗
          </a>
        )
      if (part.startsWith('**')) return <strong key={i}>{inline(part.slice(2, -2))}</strong>
      if (part.startsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>
      if (/^\[.+\]$|^"[^"]+"$/.test(part)) return <AudioText key={i} text={part.slice(1, -1)} />
      return part
    })
}
function Notes({ text }) {
  return text.split(/\n\n+/).map((p, i) =>
    p.startsWith('- ') ? (
      <ul key={i}>
        {p
          .slice(2)
          .split(/\n- /)
          .map((line, n) => (
            <li key={n}>{inline(line)}</li>
          ))}
      </ul>
    ) : (
      <p key={i}>{inline(p)}</p>
    ),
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
                {c.explanation && <Notes text={c.explanation} />}
              </div>
            </div>
          )
        })}
      </section>
    )
  )
}
// Each diagram contrasts two readings. Keep the text in HTML for reflow,
// screen readers and the same pronunciation controls as the lesson.
function Contrast({ diagram }) {
  if (!diagram) return null
  return (
    <figure className="contrast">
      <figcaption>{diagram.title}</figcaption>
      <svg aria-hidden="true" viewBox="0 0 400 34" preserveAspectRatio="none">
        <path d="M200 0 V5 Q200 16 186 16 H113 Q100 16 100 30" stroke="#ab98ff" />
        <path d="M200 0 V5 Q200 16 214 16 H287 Q300 16 300 30" stroke="#60d9c6" />
        <path d="M96 26L100 32L104 26M296 26L300 32L304 26" stroke="currentColor" />
      </svg>
      <div>
        {diagram.examples.map(([label, fr, en]) => (
          <div key={label}>
            <b>{label}</b>
            <AudioText text={fr} />
            <small>{en}</small>
          </div>
        ))}
      </div>
    </figure>
  )
}
function Reading({ m }) {
  const [lead, ...body] = (m.notes || '').split(/\n\n+/)
  return (
    <>
      <article className="guide">
        {m.culture && (
          <section className="cultureCard">
            <h2>
              <svg aria-hidden="true" width="26" height="22" viewBox="0 0 26 22">
                <rect y="2" width="26" height="18" rx="3" fill="#fff" />
                <path fill="#426cff" d="M3 2H9V20H3Q0 20 0 17V5Q0 2 3 2" />
                <path fill="#ff5265" d="M17 2H23Q26 2 26 5V17Q26 20 23 20H17Z" />
              </svg>{' '}
              Francophonie
            </h2>
            <Notes text={m.culture} />
          </section>
        )}
        <section className="grammarNotes">
          <h2>
            <Icon name="PenLine" /> Lesson notes
          </h2>
          <Notes text={lead} />
          <Contrast diagram={m.diagram} />
          {body.length > 0 && <Notes text={body.join('\n\n')} />}
        </section>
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
  const has = (type) => m.phrases.some((k) => cards[k].type === type)
  const links = [
    ['Lesson activities', 'activityPanel'],
    m.culture && ['Francophonie', 'cultureCard'],
    ['Grammar', 'grammarNotes'],
    has('expression') && ['Expressions', 'expressions'],
    m.assignments.length > 0 && ['Verbs', 'verbList'],
    has('idiom') && ['Idioms', 'lessonIdioms'],
    db.showLessonSentences && has('sentence') && ['Sentences', 'lessonSentences'],
  ].filter(Boolean)
  return (
    <>
      <button className="link" onClick={() => returnToPath(id)}>
        <Icon name="ArrowLeft" size={17} />
        Back
      </button>
      <h1>{m.title}</h1>
      <p>
        {levels[unit.level - 1]} · Unit {unit.number} · Lesson {unit.core.indexOf(id) + 1} of{' '}
        {unit.core.length}
      </p>
      <div className="lessonActions">
        <button className="btn" onClick={() => wholeLesson(id)}>
          <Icon name="Play" size={17} />
          Start session
        </button>{' '}
        <select
          aria-label="Jump to lesson section"
          value=""
          onChange={(e) => jumpToLessonSection(e.target.value)}
        >
          <option disabled value="">
            Jump to…
          </option>
          {links.map(([label, target]) => (
            <option key={target} value={target}>
              {label}
            </option>
          ))}
        </select>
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

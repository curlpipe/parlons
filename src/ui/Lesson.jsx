import { Icon, Row } from './shared'
const lessonIcons = {
  word: 'Layers',
  verb: 'Languages',
  idiom: 'Quote',
  sentence: 'MessagesSquare',
  expression: 'MessageCircle',
}
function Activities({ id }) {
  const groups = activities(id)
  return (
    <article className="activityPanel">
      {['word', 'verb', 'idiom', 'sentence'].map((kind) => {
        const rows = groups.filter(
          (a) => a.kind === kind || (kind === 'sentence' && a.kind === 'expression'),
        )
        return rows.length ? (
          <section className={kind === 'word' ? 'lessonWords' : 'lessonPart'} key={kind}>
            {kind === 'word' && <h2>Vocabulary packs</h2>}
            {rows.map((a, n) => (
              <Row
                key={a.title}
                data-tour={a.kind}
                title={a.title}
                subtitle={
                  a.total +
                  (a.kind === 'verb' ? ' forms' : ' items') +
                  ' · ' +
                  Math.floor(result(id, a).ratio * 100) +
                  '% mastered'
                }
                name={lessonIcons[a.kind]}
                tone={kind === 'word' ? n : Object.keys(lessonIcons).indexOf(a.kind)}
                onClick={() => practise([a], a.title)}
              />
            ))}
          </section>
        ) : null
      })}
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
function Reading({ m }) {
  const themes = Object.keys(m.packs)
    .filter((t) => t !== 'Verbs')
    .map((t) => t.replace(/ \d+$/, ''))
  const intro = cards[m.phrases.find((k) => cards[k].type === 'sentence')]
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
          {themes.length > 0 && <p>{themes.join(' · ')}</p>}
          {intro && (
            <div className="example">
              <div>
                <AudioText text={intro.fr} />
                <small>{intro.en[0]}</small>
              </div>
            </div>
          )}
          <Notes text={m.notes} />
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
                <p>
                  {conjugated(a).map((q) => (
                    <AudioText key={q.id} text={q.fr} />
                  ))}
                </p>
              </section>
            ))}
          </section>
        )}
        <Examples m={m} type="idiom" section="lessonIdioms" label="Idioms" />
        <Examples m={m} type="sentence" section="lessonSentences" label="Sentences" />
      </article>
    </>
  )
}
export function Lesson({ id }) {
  const m = modules[id],
    unit = unitOf(id)
  const has = (type) => m.phrases.some((k) => cards[k].type === type)
  const links = [
    ['Practice', 'activityPanel'],
    m.culture && ['Francophonie', 'cultureCard'],
    ['Grammar', 'grammarNotes'],
    has('expression') && ['Expressions', 'expressions'],
    m.assignments.length > 0 && ['Verbs', 'verbList'],
    has('idiom') && ['Idioms', 'lessonIdioms'],
    has('sentence') && ['Sentences', 'lessonSentences'],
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
      <Reading m={m} />
      <Activities id={id} />
    </>
  )
}

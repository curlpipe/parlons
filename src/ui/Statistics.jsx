import { useState, useMemo } from 'react'
import { Meter } from './shared'

const pct = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '—')
const calendar = (d) =>
  new Date(d * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const minutes = (ms) =>
  ms < 60000
    ? Math.round(ms / 1000) + 's'
    : ms < 3600000
      ? Math.round(ms / 60000) + ' min'
      : Math.floor(ms / 3600000) + 'h ' + (Math.floor(ms / 60000) % 60) + 'm'
function tally(map, id, ok) {
  if (!map.has(id)) map.set(id, { id, n: 0, right: 0 })
  const row = map.get(id)
  row.n++
  row.right += Number(ok)
}
function report(span, today) {
  const days = new Map(),
    skills = new Map(),
    lessons = new Map()
  const first = today - span + 1
  let n = 0,
    right = 0,
    ms = 0,
    previous = 0,
    previousRight = 0
  for (const e of db.log) {
    if (e.day > today) continue
    tally(days, e.day, e.ok)
    if (e.day < first) {
      if (e.day >= first - span) {
        previous++
        previousRight += Number(e.ok)
      }
      continue
    }
    n++
    right += Number(e.ok)
    ms += e.ms
    tally(skills, e.area, e.ok)
    const id = e.lesson ?? cards[e.k]?.module
    if (modules[id]) tally(lessons, id, e.ok)
  }
  const width = span === 90 ? 7 : 1
  const periods = []
  for (let end = today; end >= first; end -= width) {
    const start = Math.max(first, end - width + 1)
    const group = {
      label: start === end ? calendar(end) : calendar(start) + ' – ' + calendar(end),
      n: 0,
      right: 0,
    }
    for (let d = start; d <= end; d++) {
      group.n += days.get(d)?.n || 0
      group.right += days.get(d)?.right || 0
    }
    periods.unshift(group)
  }
  const active = [...days.keys()].sort((a, b) => a - b)
  let best = 0,
    run = 0,
    last
  for (const d of active) {
    run = last === d - 1 ? run + 1 : 1
    last = d
    best = Math.max(best, run)
  }
  return {
    n,
    right,
    ms,
    previous,
    previousRight,
    periods,
    days,
    best,
    active: active.filter((d) => d >= first).length,
    skills: [...skills.values()].sort((a, b) => b.n - a.n),
    lessons: [...lessons.values()]
      .filter((x) => x.n >= 3 && available(x.id))
      .sort((a, b) => a.right / a.n - b.right / b.n || b.n - a.n),
  }
}
function Activity({ periods }) {
  const [index, select] = useState(periods.length - 1)
  const [rate, toggle] = useState(false)
  const peak = Math.max(1, ...periods.map((p) => p.n))
  const current = periods[index]
  return (
    <article className="activityPlot">
      <div className="between">
        <h2>Practice history</h2>
        <button className="link" onClick={() => toggle(!rate)}>
          {rate ? 'Show volume' : 'Show accuracy'}
        </button>
      </div>
      <small aria-live="polite">
        {current.label} ·{' '}
        {current.n
          ? current.right +
            ' correct · ' +
            (current.n - current.right) +
            ' missed · ' +
            pct(current.right, current.n)
          : 'No attempts'}
      </small>
      <div className="plot">
        <div className="scale">
          <small>{rate ? '100%' : peak}</small>
          <small>0</small>
        </div>
        <div className="columns">
          {periods.map((v, i) => (
            <button
              key={v.label}
              aria-label={v.label + ', ' + v.right + ' correct out of ' + v.n}
              aria-pressed={index === i}
              onMouseEnter={() => select(i)}
              onFocus={() => select(i)}
              onClick={() => select(i)}
            >
              {v.n > 0 && (
                <span style={{ height: (rate ? 100 : (100 * v.n) / peak) + '%' }}>
                  <i style={{ height: (100 * v.right) / v.n + '%' }} />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="between">
        <small>{periods[0].label}</small>
        <small>{periods.at(-1).label}</small>
      </div>
      <div className="plotKey">
        <span>Correct</span>
        <span>Missed</span>
        <small>{periods.length === 13 ? 'Weekly' : 'Daily'}</small>
      </div>
    </article>
  )
}
function BySkill({ skills }) {
  return (
    <article>
      <h2>Accuracy by activity</h2>
      {skills.length ? (
        skills.map((s) => (
          <div className="skillBar" key={s.id}>
            <div className="between">
              <span>{s.id}</span>
              <small>
                {s.right}/{s.n} · {pct(s.right, s.n)}
              </small>
            </div>
            <Meter ratio={s.right / s.n} />
          </div>
        ))
      ) : (
        <p>Answer a question to see which activities need practice.</p>
      )}
    </article>
  )
}
function Habit({ days, today, best }) {
  const [focus, set] = useState(today)
  const end = today + ((7 - new Date(today * 86400000).getUTCDay()) % 7)
  const value = days.get(focus)
  return (
    <article>
      <h2>Practice calendar</h2>
      <small>
        {streak()} days in a row · Best streak {best}
      </small>
      <div className="habit" onBlur={() => set(today)}>
        {Array.from({ length: 112 }, (_, i) => {
          const d = end - 111 + i,
            count = days.get(d)?.n || 0
          return (
            <button
              disabled={d > today}
              key={d}
              data-count={count >= 50 ? 4 : count >= 20 ? 3 : count >= 5 ? 2 : count ? 1 : 0}
              aria-label={calendar(d) + ', ' + count + ' answers'}
              onClick={() => set(d)}
              onFocus={() => set(d)}
              onMouseEnter={() => set(d)}
              tabIndex={d === focus ? 0 : -1}
              onKeyDown={(e) => {
                const delta = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: -7, ArrowRight: 7 }[e.key]
                if (delta) {
                  e.preventDefault()
                  e.currentTarget.parentElement.children[i + delta]?.focus()
                }
              }}
            />
          )
        })}
      </div>
      <small aria-live="polite">
        {calendar(focus)} ·{' '}
        {value ? value.n + ' answers · ' + pct(value.right, value.n) + ' correct' : 'No attempts'}
      </small>
    </article>
  )
}
function Confidence() {
  const summary = useMemo(() => {
    const rows = { words: [[], 0, 0], expressions: [[], 0, 0] }
    const tried = new Set(Object.keys(db.history).map((k) => k.split('|')[0]))
    for (const k of tried) {
      if (!cards[k]) continue
      const { level } = confidence(k)
      if (level === 'unknown') continue
      const row = rows[isPhrase(k) ? 'expressions' : 'words']
      if (level === 'weak') row[0].push(k)
      else row[level === 'known' ? 1 : 2]++
    }
    return rows
  }, [])
  return (
    <article>
      <h2>Confidence</h2>
      <small>All attempts · practised items only</small>
      {Object.entries(summary).map(([name, [low, mid, high]]) => (
        <div key={name} className="confidenceRow">
          <b>{name === 'words' ? 'Vocabulary' : 'Sentences, expressions & idioms'}</b>
          <div className="distribution">
            {[low.length, mid, high].map((n, j) => (
              <i key={j} style={{ flex: n }} />
            ))}
          </div>
          <small>
            {confidenceLabels.weak} ({low.length}) · {confidenceLabels.known} ({mid}) ·{' '}
            {confidenceLabels.strong} ({high})
          </small>
          {low.length > 0 && (
            <button className="link" onClick={() => practiseCards(low, 'Low confidence')}>
              Practise {low.length} low-confidence {low.length === 1 ? 'item' : 'items'} →
            </button>
          )}
        </div>
      ))}
    </article>
  )
}
export function Statistics() {
  const [strong, setStrong] = useState(false)
  const [span, setSpan] = useState(30)
  const today = day()
  const r = useMemo(() => report(span, today), [span, today])
  const change =
    r.previous && r.n ? Math.round(100 * (r.right / r.n - r.previousRight / r.previous)) : null
  const metrics = [
    ['Answers', r.n.toLocaleString(), r.right + ' correct · ' + (r.n - r.right) + ' missed'],
    [
      'Accuracy',
      pct(r.right, r.n),
      change == null
        ? 'No previous comparison'
        : (change > 0 ? '+' : '') + change + ' pts vs previous ' + span + ' days',
    ],
    [
      'Active days',
      r.active + ' / ' + span,
      Math.round(r.n / (r.active || 1)) + ' answers per active day',
    ],
    [
      'Answer time',
      minutes(r.ms),
      r.n ? (r.ms / r.n / 1000).toFixed(1) + 's per answer' : 'No timed answers',
    ],
  ]
  const progress = levels.map((l, i) => ({ l, ...levelProgress(i) }))
  return (
    <section className="statsPage">
      <div className="between">
        <h1>Statistics</h1>
        <div className="periodPicker">
          {[7, 30, 90].map((n) => (
            <button key={n} aria-pressed={span === n} onClick={() => setSpan(n)}>
              {n} days
            </button>
          ))}
        </div>
      </div>
      <div className="metricGrid">
        {metrics.map(([label, value, info]) => (
          <article key={label}>
            <small>{label}</small>
            <b>{value}</b>
            <small>{info}</small>
          </article>
        ))}
      </div>
      <div className="statGrid">
        <Activity periods={r.periods} key={span} />
        <BySkill skills={r.skills} />
      </div>
      <article className="lessonStats">
        <div className="between">
          <h2>{strong ? 'Strongest lessons' : 'Lessons to revisit'}</h2>
          {!!r.lessons.length && (
            <button className="link" onClick={() => setStrong(!strong)}>
              Show {strong ? 'weakest' : 'strongest'}
            </button>
          )}
        </div>
        <small>
          {strong ? 'Highest' : 'Lowest'} accuracy over the last {span} days · at least three attempts
        </small>
        {(strong ? [...r.lessons].reverse() : r.lessons).slice(0, 4).map(({ id, right, n }) => (
          <button key={id} onClick={() => lesson(id)}>
            <span>{lessonSource(id)}</span>
            <small>
              {right}/{n} · {pct(right, n)} →
            </small>
          </button>
        ))}
        {!r.lessons.length && <p>Practise a lesson to see your results here.</p>}
      </article>
      <h2>All-time progress</h2>
      <div className="statGrid">
        <Habit days={r.days} today={today} best={r.best} />
        <Confidence />
      </div>
      <article>
        <h2>Course progress</h2>
        <small>
          {progress.reduce((a, b) => a + b.done, 0)} of {path.length} lessons complete ·{' '}
          {db.log.length.toLocaleString()} answers
        </small>
        {progress.map(({ l, total, done }) => (
          <div className="levelStats" key={l}>
            <b>{l}</b>
            <Meter ratio={done / (total || 1)} />
            <small>
              {done} / {total}
            </small>
          </div>
        ))}
      </article>
    </section>
  )
}

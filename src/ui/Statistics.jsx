import { useState, useMemo, useRef } from 'react'
import { AccuracyBars, Meter } from './shared'

const pct = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '—')
const calendar = (d, year = false) =>
  new Date(d * 86400000).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: year ? 'numeric' : undefined,
    timeZone: 'UTC',
  })
const windows = [
  [7, '7 days'],
  [30, '30 days'],
  [90, '90 days'],
  [182, '6 months'],
  [365, '1 year'],
  [null, 'All time'],
]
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
    lessons = new Map(),
    lessonAreas = new Map()
  let first = span == null ? today : today - span + 1
  let n = 0,
    right = 0,
    ms = 0,
    previous = 0,
    previousRight = 0
  for (const e of db.log) {
    if (e.day > today) continue
    if (span == null) first = Math.min(first, e.day)
    tally(days, e.day, e.ok)
    const id = e.lesson ?? cards[e.k]?.module
    if (modules[id]) {
      const kind =
        e.kind ??
        (e.k ? cardItem(e.k).kind : ['Conjugation', 'ConjiTable'].includes(e.area) ? 'verb' : undefined)
      if (kind) {
        const key = id + '|' + kind
        if (!lessonAreas.has(key)) lessonAreas.set(key, [])
        keepConfidenceAnswer(lessonAreas.get(key), e.ok)
      }
    }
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
    if (modules[id]) tally(lessons, id, e.ok)
  }
  const duration = today - first + 1
  const width = duration <= 30 ? 1 : duration <= 182 ? 7 : 30 * Math.ceil(duration / 1080)
  const periods = Array.from({ length: Math.ceil(duration / width) }, (_, index) => {
    const end = today - index * width
    const start = Math.max(first, end - width + 1)
    return {
      label:
        start === end
          ? calendar(end)
          : calendar(start, duration > 365) + ' – ' + calendar(end, duration > 365),
      n: 0,
      right: 0,
    }
  })
  for (const [d, { n, right }] of days) {
    if (d < first) continue
    const group = periods[Math.floor((today - d) / width)]
    group.n += n
    group.right += right
  }
  periods.reverse()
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
    duration,
    periodWidth: width,
    days,
    best,
    active: active.filter((d) => d >= first).length,
    skills: [...skills.values()].sort((a, b) => a.right / a.n - b.right / b.n || b.n - a.n),
    lessonAreas,
    lessonsPractised: lessons.size,
    lessons: [...lessons.values()]
      .filter((x) => x.n >= 3 && available(x.id))
      .sort((a, b) => a.right / a.n - b.right / b.n || b.n - a.n),
  }
}
const lessonAreaLabels = {
  word: 'Vocabulary',
  verb: 'Conjugation',
  idiom: 'Idioms',
  expression: 'Expressions',
  sentence: 'Sentences',
}
function LessonConfidence({ areas }) {
  const [lessonId, select] = useState(currentLesson)
  const detail = useRef(null)
  const confidenceByLesson = useMemo(
    () =>
      new Map(
        path.map((id) => {
          const byArea = new Map()
          for (const kind of new Set(activities(id).map((group) => group.kind))) {
            const window = areas.get(id + '|' + kind) || []
            byArea.set(kind, confidenceScore(window.filter(Boolean).length, window.length))
          }
          const tried = [...byArea.values()].filter((area) => area.rate != null).length
          const average = byArea.size
            ? [...byArea.values()].reduce((sum, area) => sum + (area.rate ?? 0), 0) / byArea.size
            : 0
          return [id, { byArea, tried, average, level: confidenceLevel(tried ? average : null) }]
        }),
      ),
    [areas],
  )
  const current = confidenceByLesson.get(lessonId)
  return (
    <article className="lessonConfidence">
      <h2>Lesson confidence</h2>
      <small>
        Each area uses its last {confidenceWindow} answers, with at least {confidenceMinimum} required.
        Unknown areas count as zero in the lesson average.
      </small>
      <div className="lessonConfidenceGrid">
        {levels.map((level, index) => (
          <div className="confidenceBand" key={level}>
            <b>{level}</b>
            <div className="confidenceUnits">
              {units
                .filter((unit) => unit.level === index + 1)
                .map((unit) => (
                  <div className="lessonSquares" key={unit.id} role="group" aria-label={unit.title}>
                    {unit.core.map((id) => {
                      const confidence = confidenceByLesson.get(id).level
                      const label = lessonSource(id) + ' · ' + confidenceLabels[confidence]
                      return (
                        <button
                          key={id}
                          data-confidence={confidence}
                          aria-label={label}
                          title={label}
                          aria-pressed={lessonId === id}
                          onClick={() => {
                            select(id)
                            detail.current.scrollIntoView({ block: 'nearest' })
                          }}
                        >
                          {lessonNumber(id)}
                        </button>
                      )
                    })}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className="lessonConfidenceLegend">
        {Object.entries(confidenceLabels).map(([key, label]) => (
          <span key={key}>
            <i data-confidence={key} />
            {label}
          </span>
        ))}
      </div>
      <div ref={detail} className="lessonConfidenceDetail">
        <div className="between">
          <div aria-live="polite">
            <b>{lessonSource(lessonId)}</b>
            <small>
              {confidenceLabels[current.level]} ·{' '}
              {current.tried
                ? pct(current.average, 1) +
                  ' average · ' +
                  current.tried +
                  '/' +
                  current.byArea.size +
                  ' areas rated'
                : 'Not enough recent answers'}
            </small>
          </div>
          {available(lessonId) && (
            <button className="link" onClick={() => lesson(lessonId)}>
              Open lesson
            </button>
          )}
        </div>
        <dl className="confidenceAreas" aria-label="Confidence by lesson area" aria-live="polite">
          {Object.entries(lessonAreaLabels).map(([kind, label]) => {
            const area = current.byArea.get(kind)
            return (
              <div key={kind}>
                <dt>{label}</dt>
                <dd>
                  {area ? (
                    <>
                      <AccuracyBars right={area.right} total={area.total} />
                      <small>
                        {area.rate == null
                          ? 'Unknown · ' + area.total + '/' + confidenceMinimum + ' recent answers'
                          : confidenceLabels[area.level] +
                            ' · ' +
                            pct(area.right, area.total) +
                            ' correct'}
                      </small>
                    </>
                  ) : (
                    <small>Not in this lesson</small>
                  )}
                </dd>
              </div>
            )
          })}
        </dl>
      </div>
    </article>
  )
}
function ConjugationConfidence() {
  const [strong, setStrong] = useState(false)
  const [tense, setTense] = useState('all')
  const [person, setPerson] = useState('all')
  const forms = useMemo(() => [...conjugationOverview().forms.values()], [])
  const tenses = [...new Set(forms.map((form) => form.tense))].sort(frenchOrder.compare)
  const pronouns = [...persons, ''].filter((subject) => forms.some((form) => form.person === subject))
  const direction = strong ? -1 : 1
  const rows = forms
    .filter(
      (form) =>
        (tense === 'all' || tense === form.tense) && (person === 'all' || person === form.person),
    )
    .sort((a, b) => {
      if (a.rate == null || b.rate == null) return Number(a.rate == null) - Number(b.rate == null)
      return direction * (a.rate - b.rate) || b.total - a.total
    })
  return (
    <article className="conjugationStats">
      <h2>Conjugation confidence</h2>
      <small>
        Last {confidenceWindow} answers per form · at least {confidenceMinimum} required
      </small>
      {!!forms.length && (
        <div className="conjugationFilters">
          <select
            aria-label="Conjugation confidence tense"
            value={tense}
            onChange={(event) => setTense(event.target.value)}
          >
            <option value="all">All tenses</option>
            {tenses.map((value) => (
              <option key={value} value={value}>
                {tenseLabel(value)}
              </option>
            ))}
          </select>
          <select
            aria-label="Conjugation confidence pronoun"
            value={person}
            onChange={(event) => setPerson(event.target.value)}
          >
            <option value="all">All pronouns</option>
            {pronouns.map((value) => (
              <option key={value} value={value}>
                {subjectLabel(value)}
              </option>
            ))}
          </select>
          <button className="link" onClick={() => setStrong(!strong)}>
            Show {strong ? 'weakest' : 'strongest'}
          </button>
        </div>
      )}
      {rows.length ? (
        <ol>
          {rows.slice(0, 8).map((row) => {
            const { verb, tense, person, right, total } = row
            const form = conjugated({ verb, tense, persons: [person] })[0]
            return (
              <li key={formConfidenceKey(row)}>
                <div className="conjugationConfidenceRow">
                  <div>
                    <small lang="fr">{tenseLabel(tense)}</small>
                    <div lang="fr">
                      {person && subjectLabel(person, verb) + ' + '}
                      {verb} = <b>{form?.answer ?? '—'}</b>
                    </div>
                  </div>
                  <AccuracyBars right={right} total={total} />
                  <small>
                    {row.rate == null
                      ? total + '/' + confidenceMinimum + ' answers'
                      : right + '/' + total}
                  </small>
                  <small>{row.rate == null ? '—' : pct(right, total)}</small>
                </div>
              </li>
            )
          })}
        </ol>
      ) : (
        <p>
          {forms.length
            ? 'No attempts match these filters.'
            : 'Practise conjugations to see confidence by verb, tense and pronoun.'}
        </p>
      )}
    </article>
  )
}
function lessonPace(today) {
  const completed = new Set(db.done)
  const dated = [...completed]
    .map((id) => db.completedOn?.[id])
    .filter((date) => Number.isInteger(date) && date <= today)
  function average(dates) {
    if (dates.length < 3) return null
    const elapsed = Math.max(...dates) - Math.min(...dates)
    return elapsed >= 7 ? elapsed / (dates.length - 1) : null
  }
  const measured = average(dated)
  if (measured != null)
    return { days: measured, source: 'your recorded lesson completions', sample: dated.length }

  // Older progress has no completion dates. First practice dates approximate
  // the pace of moving through lessons without counting later review.
  const firstPractice = new Map()
  for (const event of db.log) {
    const id = event.lesson ?? cards[event.k]?.module
    if (!completed.has(id) || event.day > today) continue
    firstPractice.set(id, Math.min(firstPractice.get(id) ?? event.day, event.day))
  }
  const inferred = average([...firstPractice.values()])
  if (inferred != null)
    return {
      days: inferred,
      source: 'the first practice dates of your completed lessons',
      sample: firstPractice.size,
    }
  return { days: 150 / dailySize() }
}
function formatDuration(days) {
  const unit = (n, name) => n + ' ' + name + (n === 1 ? '' : 's')
  if (days < 30) return unit(days, 'day')
  const months = Math.round(days / (365.25 / 12))
  if (months < 12) return unit(months, 'month')
  const years = Math.floor(months / 12)
  const remainder = months % 12
  return unit(years, 'year') + (remainder ? ' ' + unit(remainder, 'month') : '')
}
function lessonFraction(id) {
  let required = 0,
    credited = 0
  for (const activity of activities(id)) {
    const { coverage } = rules[activity.kind]
    const target = Math.ceil((activity.total * coverage) / 100)
    const { right, seen } = result(id, activity)
    const exposure = activity.kind === 'word' ? seen / activity.total : 1
    required += target
    credited += target * Math.min(1, right / target, exposure)
  }
  return required ? credited / required : 0
}
function CourseEstimate({ today }) {
  const placement = path.indexOf(db.placedAt)
  const at = currentLesson()
  const unit = unitOf(at)
  const band = pathLevel(at)
  const remainingPath = new Set(path.slice(Math.max(0, placement)).filter((id) => !finished(id)))
  const pendingExams = new Set(
    bands().flatMap((lessons, index) =>
      path.indexOf(lessons.at(-1)) >= placement && !examPassed(index) ? [index] : [],
    ),
  )
  const progress = remainingPath.has(at) ? lessonFraction(at) : 0
  const pace = useMemo(() => lessonPace(today), [today])
  const paceText = pace.days.toLocaleString(undefined, { maximumFractionDigits: 1 })
  const rows = [
    ['lesson', 'Lesson ' + lessonNumber(at), [at], 0],
    ['unit', 'Unit ' + unit.number, unit.core, 0],
    ['level', levels[band] + ' level', bands()[band], Number(pendingExams.has(band))],
    ['course', 'Entire course', path, pendingExams.size],
  ].map(([id, title, scope, exams]) => {
    const remaining = scope.filter((lesson) => remainingPath.has(lesson)).length
    const fraction = scope.includes(at) ? progress : 0
    const days = Math.ceil((remaining ? Math.max(1, (remaining - fraction) * pace.days) : 0) + exams)
    return { id, title, remaining, exams, days }
  })
  const course = rows.at(-1)
  return (
    <article className="courseEstimate">
      <h2>Estimated time to finish</h2>
      <dl className="finishEstimates">
        {rows.map(({ id, title, remaining, exams, days }) => (
          <div key={id} data-scope={id}>
            <dt>{title}</dt>
            <dd>
              <strong>{days ? 'About ' + formatDuration(days) : 'Complete'}</strong>
              {!!(remaining || exams) && (
                <small>
                  {remaining > 0 && remaining + (remaining === 1 ? ' lesson' : ' lessons')}
                  {remaining > 0 && exams > 0 && ' · '}
                  {exams > 0 && exams + (exams === 1 ? ' exam' : ' exams')}
                </small>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {course.days ? (
        <small>
          {course.remaining > 0 &&
            (pace.sample
              ? 'At your pace of ' +
                paceText +
                ' days per lesson, based on ' +
                pace.source +
                ' (' +
                pace.sample +
                ' lessons).'
              : 'Planning estimate of ' +
                paceText +
                ' days per lesson at ' +
                dailySize() +
                ' questions per day.')}
          {course.exams > 0 && ' Allows one day per remaining exam.'}
        </small>
      ) : (
        <p>
          {placement > 0 && path.some((id) => !finished(id))
            ? 'Your course path from placement is complete.'
            : 'All lessons and final exams are complete.'}
        </p>
      )}
    </article>
  )
}
function Activity({ periods, width }) {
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
        <small>{width === 1 ? 'Daily' : width === 7 ? 'Weekly' : width + '-day periods'}</small>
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
      <small>
        Last {confidenceWindow} answers per item · at least {confidenceMinimum} required
      </small>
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
  const periodLabel = windows.find(([value]) => value === span)[1]
  const change =
    r.previous && r.n ? Math.round(100 * (r.right / r.n - r.previousRight / r.previous)) : null
  const metrics = [
    ['Answers', r.n.toLocaleString(), r.right + ' correct · ' + (r.n - r.right) + ' missed'],
    [
      'Accuracy',
      pct(r.right, r.n),
      change == null
        ? 'No previous comparison'
        : (change > 0 ? '+' : '') + change + ' pts vs previous ' + periodLabel,
    ],
    [
      'Active days',
      span == null ? r.active.toLocaleString() : r.active + ' / ' + r.duration,
      Math.round(r.n / (r.active || 1)) + ' answers per active day',
    ],
    [
      'Time spent answering',
      minutes(r.ms),
      r.n ? (r.ms / r.n / 1000).toFixed(1) + 's per answer' : 'No timed answers',
    ],
    ['Lessons practised', r.lessonsPractised, span == null ? 'All time' : 'In the last ' + periodLabel],
  ]
  const progress = levels.map((l, i) => ({ l, ...levelProgress(i) }))
  return (
    <section className="statsPage">
      <div className="between">
        <h1>Statistics</h1>
        <div className="periodPicker">
          {windows.map(([value, label]) => (
            <button key={label} aria-pressed={span === value} onClick={() => setSpan(value)}>
              {label}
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
      <CourseEstimate today={today} />
      <div className="statGrid">
        <Activity periods={r.periods} width={r.periodWidth} key={periodLabel} />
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
          {strong ? 'Highest' : 'Lowest'} accuracy{' '}
          {span == null ? 'of all time' : 'over the last ' + periodLabel} · at least three attempts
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
      <LessonConfidence areas={r.lessonAreas} />
      <div className="statGrid">
        <Habit days={r.days} today={today} best={r.best} />
        <Confidence />
      </div>
      <ConjugationConfidence />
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

import { Meter, Row } from './shared'

function rankings(log, field) {
  const summary = new Map()
  for (const entry of log) {
    const key = entry[field]
    if (!key) continue
    const item = summary.get(key) || { key, right: 0, total: 0 }
    item.right += Number(entry.ok)
    item.total++
    summary.set(key, item)
  }
  return Array.from(summary.values(), (item) => ({
    ...item,
    name: field === 'k' ? nounLabel(cards[item.key]) : item.key,
    p: Math.round((item.right * 100) / item.total),
  })).sort((a, b) => a.p - b.p || b.total - a.total)
}

function Ranking({ title, items }) {
  return (
    <article>
      <h3>{title}</h3>
      {!items.length && <p>Answer questions to see your results.</p>}
      {items.slice(0, 5).map(({ i, name, right, total, p }) => {
        const text = right + '/' + total + ' correct · ' + p + '%'
        return i != null ? (
          <Row
            key={i}
            title={modules[i].title}
            subtitle={levels[pathLevel(i)] + ' · ' + unitOf(i).title + ' · ' + text}
            name="BookOpen"
            tone={pathLevel(i)}
            onClick={() => lesson(i)}
            ratio={p / 100}
          />
        ) : (
          <div key={name}>
            <div className="between rankLine">
              <p>{name}</p>
              <small>{text}</small>
            </div>
            <Meter ratio={p / 100} />
          </div>
        )
      })}
    </article>
  )
}
export function Statistics() {
  const log = db.log,
    n = log.length,
    right = log.filter((x) => x.ok).length
  const week = Array.from({ length: 7 }, (_, i) => log.filter((x) => x.day === day() - 6 + i).length)
  const totals = [
    [right, 'Correct'],
    [n - right, 'Incorrect'],
    [n ? Math.round((right * 100) / n) + '%' : '—', 'Accuracy'],
    [n ? (log.reduce((s, x) => s + x.ms, 0) / n / 1000).toFixed(1) + 's' : '—', 'Avg. answer'],
  ]
  return (
    <>
      <h1>Statistics</h1>
      <p>Your progress on this device</p>
      <details className="backup">
        <summary>Move or back up progress</summary>
        <p>
          Save your lessons, scores and reviews to a file. Only load backups you trust. Importing
          replaces progress in this browser.
        </p>
        <button className="btn" onClick={downloadProgress}>
          Download progress
        </button>
        <label>
          Load a backup <input type="file" accept=".json" onChange={(e) => loadProgress(e.target)} />
        </label>
        <button className="outline dangerReset" onClick={resetProgress}>
          Reset all progress
        </button>
        <p id="importStatus" role="status" />
      </details>
      <div className="modes">
        {totals.map(([value, label]) => (
          <article key={label}>
            <h2>{value}</h2>
            <small>{label}</small>
          </article>
        ))}
      </div>
      <article>
        <h3>Questions answered · last 7 days</h3>
        <div className="chart">
          {week.map((v, i) => (
            <div key={i}>
              {v}
              <i style={{ height: 3 + (95 * v) / Math.max(...week, 1) }} />
              {new Date((day() - 6 + i) * 86400000).toLocaleDateString('en', {
                weekday: 'short',
                timeZone: 'UTC',
              })}
            </div>
          ))}
        </div>
      </article>
      {[
        ['lessons', lessonResults()],
        ['areas', rankings(log, 'area')],
        ['vocabulary', rankings(log, 'k')],
      ].map(([name, items]) => (
        <div key={name} className="pair">
          <Ranking title={'Weakest ' + name} items={items} />
          <Ranking
            title={'Strongest ' + name}
            items={[...items].sort((a, b) => b.p - a.p || b.total - a.total)}
          />
        </div>
      ))}
    </>
  )
}

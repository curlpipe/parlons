import { useState, useEffect } from 'react'
import { TranslationTester } from './TranslationTester'
function SizeSetting({ field, label, value, sizes = sessionSizes, format = (n) => n, help }) {
  return (
    <label className="sessionSize">
      <span>
        {label}
        <small>{help}</small>
      </span>
      <select
        aria-label={label}
        defaultValue={value}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (n) db[field] = n
          else delete db[field]
          save()
        }}
      >
        {sizes.map((n) => (
          <option key={n} value={n}>
            {format(n)}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Settings() {
  const [count, setCount] = useState(() => readTranslationChecks().length)
  useEffect(() => {
    const refresh = () => setCount(readTranslationChecks().length)
    window.addEventListener('parlons:checks', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('parlons:checks', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  function preference(key, label, fallback = true) {
    return (
      <label>
        <input
          type="checkbox"
          defaultChecked={db[key] ?? fallback}
          onChange={(e) => {
            db[key] = e.target.checked
            save()
          }}
        />
        {label}
      </label>
    )
  }
  return (
    <>
      <h1>Settings</h1>
      <article className="preferences">
        <h2>Practice</h2>
        <SizeSetting
          field="size"
          label="Questions per session"
          value={limit()}
          help="For lesson, deck and custom sessions."
        />
        <SizeSetting
          field="dailySize"
          label="Daily practice"
          value={dailySize()}
          sizes={dailySizes}
          format={(n) => dailyDuration(n) + ' · ' + n + ' questions'}
          help="Start practice mixes due reviews with your latest lesson."
        />
        <SizeSetting
          field="globalLimit"
          label="Global reviews per day"
          value={db.globalLimit || 0}
          sizes={[0, ...sessionSizes]}
          format={(n) => n || 'Automatic · two thirds of daily practice'}
          help="The daily review cap is shared by Start practice and the global deck."
        />
        {preference('showLessonSentences', 'Show example sentences in lessons', false)}
        {preference('accents', 'Show French accent keys when typing')}
        {preference('readBack', 'Play French audio after answering')}
      </article>
      <article className="translationSettings">
        <h2>Translation checks</h2>
        {preference(
          'geminiChecks',
          'Ask an LLM about unrecognised translations',
          localVerificationDefault,
        )}
        <small>
          Only unresolved sentences and your answers go to the external LLM. Avoid personal details.
        </small>
        <div className="checkExport">
          <span aria-live="polite">
            {count} saved LLM verification{count === 1 ? '' : 's'}
          </span>
          <button className="outline" disabled={!count} onClick={exportTranslationChecks}>
            Export
          </button>
        </div>
      </article>
      <TranslationTester />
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
      <details>
        <summary>Help</summary>

        <button className="link" onClick={() => tutorial()}>
          Show tutorial
        </button>
        <a className="aboutLink" href={location.protocol === 'file:' ? 'index.html' : '/'}>
          About Parlons · Learn for free ↗
        </a>
      </details>
    </>
  )
}

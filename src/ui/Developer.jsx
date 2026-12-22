import { useState, memo } from 'react'

// Extract text without mounting a second live guide or firing its toggle handlers.
function guideText(html) {
  const root = new DOMParser().parseFromString(html, 'text/html')
  root.querySelectorAll('button,svg,a').forEach((el) => el.remove())
  root.querySelectorAll('td,th,small,b').forEach((el) => el.after(' '))
  root.querySelectorAll('h2,h3,summary,p,tr,dt,dd,.example').forEach((el) => el.after('\n'))
  return root.body.textContent
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}
function downloadPacks(packs) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(packs)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'imports.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const words = (ids) => [...new Set(ids.flatMap(studyKeys))].filter((k) => cards[k].kind === 'word')

const SourceNotes = memo(function SourceNotes({ unit, i }) {
  const all = words(unit.core),
    m = modules[i]
  return (
    <>
      {' '}
      <details>
        <summary>Unit vocabulary · {all.length} words</summary>
        {unit.core.map((j) => (
          <section key={j}>
            <h3>{modules[j].title}</h3>
            <p>
              {words([j])
                .map((k) => {
                  const c = lessonCard(k, j)
                  return c.fr + (c.gender ? ' (' + c.gender + ')' : '') + ' — ' + c.en[0]
                })
                .join(' · ') || 'No vocabulary cards'}
            </p>
          </section>
        ))}
      </details>
      <details>
        <summary>Francophonie · {m.title}</summary>
        <p>{guideText(culturalNote(i))}</p>
      </details>
      <details>
        <summary>Grammar guide · {m.title}</summary>
        <p>{guideText(workedGuide(i))}</p>
      </details>
    </>
  )
})
function PackEditor({ unit, i }) {
  const [count, setCount] = useState(200)
  const [raw, setRaw] = useState('')
  const [preview, setPreview] = useState(null)
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState('')
  const m = modules[i],
    level = levels[unit.level - 1]
  const lessonWords = words([i])
  const grammar = [guideFor(i), m.clinic, ...(m.importGrammar || [])].filter(Boolean)
  const prompt = [
    'Write French course material for CEFR ' +
      level +
      '. Unit: ' +
      unit.title +
      '. Lesson theme: ' +
      m.title +
      '.',
    'Give me ' +
      count +
      ' new words at ' +
      level +
      ' for this theme, 10 useful phrases, 5 idioms and 15 natural sentences. Stay within the level, including every example. Prefer fewer suitable entries to padding. Use English translations specific to this theme.',
    'Expand the grammar bite below. Explain one relevant contrast in English with two bilingual examples and a specific common mistake. Keep the new section complementary. Use **bold** sparingly.',
    'Return ONLY one compact JSON object, no Markdown fences. Replace the sample fields, keep the numeric lesson and level. Use arrays of rows exactly as shown. Plain text, no HTML, pipes or embedded newlines. Use [] when empty.',
    JSON.stringify({
      lesson: i,
      level,
      words: [['French headword', 'English', 'tag']],
      phrases: [['French phrase', 'English']],
      sentences: [['French sentence', 'English']],
      idioms: [
        [
          'French expression',
          'English',
          'French example',
          'English example',
          'English situation 1',
          'English situation 2',
          'English situation 3',
        ],
      ],
      grammar: [
        ['Title', 'Explanation', 'French 1', 'English 1', 'French 2', 'English 2', 'Usage note'],
      ],
    }),
    'Word tags: m or f for nouns, adj, adv, v or other. Use bare singular nouns without articles, infinitive verbs, no phrases in words. Use infinitive idiom headings where possible. Each situation should invite the same example reply without revealing it.',
    'Current grammar: ' + JSON.stringify(grammar),
    'Culture: ' + lessonCulture(i).title + '. ' + lessonCulture(i).fr,
    'Avoid these lesson words and expressions: ' +
      [
        ...lessonWords.map((k) => cards[k].fr),
        ...phraseKeys(i).map((k) => cards[k].fr),
        ...(m.idiomIds || []).map((j) => idioms[j][0]),
      ].join(', '),
  ].join('\n')
  function validate(text = raw, target = i) {
    try {
      const result = parseCoursePacks(
        text
          .trim()
          .replace(/^\x60{3}(?:json)?\s*/i, '')
          .replace(/\x60{3}$/, ''),
        target,
      )
      setPreview(result)
      setMessage('')
    } catch (e) {
      setPreview(null)
      setMessage(e.message)
    }
  }
  function apply() {
    try {
      const existing = localStorage.getItem(importStorage)
      if (importWarning || existing !== initialPackText)
        throw Error('Local packs changed. Reload before importing.')
      localStorage.setItem(importStorage, JSON.stringify([...localPacks, ...preview.clean]))
      location.reload()
    } catch (e) {
      setMessage('Could not save. Download the clean JSON instead. ' + e.message)
    }
  }
  return (
    <>
      <SourceNotes unit={unit} i={i} />
      <h3>1. Generate the lesson prompt</h3>
      <label>
        Requested words
        <select
          value={count}
          onChange={(e) => {
            setCount(Number(e.target.value))
            setCopied('')
          }}
        >
          {[25, 50, 100, 200].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <textarea readOnly aria-label="AI prompt" rows={9} value={prompt} />
      <button
        className="btn"
        onClick={async (e) => {
          const box = e.currentTarget.previousElementSibling
          try {
            await navigator.clipboard.writeText(prompt)
            setCopied('Copied')
          } catch {
            box.select()
            setCopied('Selected. Use your copy shortcut.')
          }
        }}
      >
        Copy prompt
      </button>{' '}
      <span role="status">{copied}</span>
      <h3>2. Check the response</h3>
      <p>
        Paste the reply here. Check the French and level yourself. Validation checks structure and
        repeated French entries across the course.
      </p>
      <textarea
        aria-label="AI response"
        placeholder="Paste JSON here"
        rows={7}
        value={raw}
        onChange={(e) => {
          setRaw(e.target.value)
          setPreview(null)
          setMessage('')
        }}
      />
      <button className="outline" onClick={() => validate()}>
        Validate JSON
      </button>
      <label>
        Restore an exported JSON file across lessons
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files[0]
            if (!file) return
            e.target.value = ''
            try {
              const text = await file.text()
              setRaw(text)
              validate(text, 'all')
            } catch (error) {
              setPreview(null)
              setMessage(error.message)
            }
          }}
        />
      </label>
      {message && <p role="alert">{message}</p>}
      {preview && (
        <section aria-live="polite">
          <h3>3. Review additions</h3>
          {preview.clean.map((pack, n) => (
            <p key={n}>
              {pack.level} · {unitOf(pack.lesson).title} · {modules[pack.lesson].title}
            </p>
          ))}
          <p>
            {preview.skipped.length} duplicates skipped. {preview.skipped.slice(0, 12).join(', ')}
          </p>
          {Object.keys(importFields).map((k) => {
            const rows = preview.clean.flatMap((p) => p[k])
            return (
              <details key={k}>
                <summary>
                  {rows.length} {k}
                </summary>
                {rows.map((r, n) => (
                  <p key={n}>{r.join(' · ')}</p>
                ))}
              </details>
            )
          })}
          {!!preview.clean.length && (
            <>
              <p>
                Adding to this browser reloads the app. For a permanent course update, download the
                cleaned file and share it with Codex.
              </p>
              <button className="btn" onClick={apply}>
                Add to this browser
              </button>
              <button className="outline" onClick={() => downloadPacks(preview.clean)}>
                Download clean JSON
              </button>
            </>
          )}
        </section>
      )}
    </>
  )
}
function Editor() {
  const [band, setBand] = useState(0)
  const [unitId, setUnit] = useState(units[0].id)
  const [i, setLesson] = useState(units[0].core[0])
  const unit = units.find((u) => u.id === unitId)
  const choose = (u) => {
    setUnit(u.id)
    setLesson(u.core[0])
  }
  return (
    <div className="developer">
      <p>
        Choose a lesson, copy its prompt into your preferred AI and paste the reply below. Nothing is
        sent automatically. Local packs are separate from progress backups.
      </p>
      {importWarning && <p role="alert">{importWarning}</p>}
      {!!localPacks.length && (
        <>
          {' '}
          <button className="outline" onClick={() => downloadPacks(localPacks)}>
            Export all local packs ({localPacks.length})
          </button>
          <button className="outline" onClick={() => downloadPacks([...course.imports, ...localPacks])}>
            Export merged course additions
          </button>
          <p>
            The merged file includes the shared additions from this build and your local packs. Keep it
            with your course files.
          </p>
        </>
      )}
      <label>
        CEFR level
        <select
          value={band}
          onChange={(e) => {
            const n = Number(e.target.value)
            setBand(n)
            choose(units.find((u) => u.level === n + 1))
          }}
        >
          {levels.map((l, n) => (
            <option key={l} value={n}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label>
        Unit
        <select
          value={unitId}
          onChange={(e) => choose(units.find((u) => u.id === Number(e.target.value)))}
        >
          {units
            .filter((u) => u.level === band + 1)
            .map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
        </select>
      </label>
      <label>
        Lesson
        <select value={i} onChange={(e) => setLesson(Number(e.target.value))}>
          {unit.core.map((j) => (
            <option key={j} value={j}>
              {modules[j].title}
            </option>
          ))}
        </select>
      </label>
      <PackEditor key={i} unit={unit} i={i} />
    </div>
  )
}
export function Developer() {
  const [open, setOpen] = useState(false)
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Developer panel</summary>
      {open && <Editor />}
    </details>
  )
}

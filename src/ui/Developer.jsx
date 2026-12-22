import { ExerciseContent } from './shared'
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
function SaveToRepo({ packs, children }) {
  const [state, setState] = useState('')
  const [error, setError] = useState('')
  if (!window.parlonsLocalWriter)
    return <p>Run npm run dev and open the local app to save directly to the repository.</p>
  async function save() {
    setState('saving')
    setError('')
    try {
      const response = await fetch('/__parlons/imports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(packs),
      })
      const result = await response.json()
      if (!response.ok) throw Error(result.error)
      setState(
        result.added
          ? 'Saved to data/browser/imports.json. Reload the course to see the additions, then commit this file to share them.'
          : 'These additions are already in the repository.',
      )
    } catch (e) {
      setError(e.message)
      setState('')
    }
  }
  if (state && state !== 'saving')
    return (
      <div role="status">
        <p>{state}</p>
        <button className="btn" onClick={() => location.reload()}>
          Reload course
        </button>
      </div>
    )
  return (
    <>
      <button className="btn" disabled={!!state} onClick={save}>
        {state ? 'Saving…' : children}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
function Review({ preview, apply }) {
  const fields = Object.keys(importFields)
  const [selected, setSelected] = useState(
    () => new Set(preview.clean.flatMap((pack) => fields.flatMap((k) => pack[k]))),
  )
  function toggle(rows, checked) {
    setSelected((current) => {
      const next = new Set(current)
      for (const row of rows) checked ? next.add(row) : next.delete(row)
      return next
    })
  }
  const packs = []
  const sections = preview.review.map((pack, n) => {
    const excluded = preview.filtered.filter((entry) => entry.pack === pack)
    const out = { lesson: pack.lesson, level: pack.level }
    for (const k of fields) out[k] = pack[k].filter((row) => selected.has(row))
    for (const { row } of excluded) if (selected.has(row)) out.words.push(row)
    const overrides = out.words.filter(([fr, , tag]) => !contentWord(fr, tag)).map((row) => row[0])
    if (overrides.length) out.keepWords = overrides
    if (fields.some((k) => out[k].length)) packs.push(out)
    if (!excluded.length && !fields.some((k) => pack[k].length)) return null
    function group(name, items) {
      const format =
        name === 'Grammar' ? grammarSupplement : name === 'Culture' ? cultureSupplement : null
      if (!items.length) return null
      const rows = items.filter((item) => !item.blocked).map((item) => item.row)
      const count = rows.filter((row) => selected.has(row)).length
      return (
        <details key={name} className="reviewGroup">
          <summary>
            {name} · {count} selected of {items.length}
          </summary>
          {!!rows.length && (
            <button className="link" onClick={() => toggle(rows, count !== rows.length)}>
              {count === rows.length ? 'Deselect all' : 'Select all'}
            </button>
          )}
          {items.map(({ row, blocked, reason }, j) => (
            <div key={j}>
              <label className="reviewItem">
                <input
                  type="checkbox"
                  checked={selected.has(row)}
                  disabled={blocked}
                  onChange={(e) => toggle([row], e.target.checked)}
                />
                <span>
                  <b>{row[0]}</b>
                  {!format && ' · ' + row.slice(1).join(' · ')}
                  {reason && <small>{reason}</small>}
                </span>
              </label>
              {format && <ExerciseContent className="notePreview" html={format(row)} />}
            </div>
          ))}
        </details>
      )
    }
    return (
      <section key={n}>
        <h3>
          {pack.level} · {unitOf(pack.lesson).title} · {modules[pack.lesson].title}
        </h3>
        {fields.map((k) =>
          group(
            k[0].toUpperCase() + k.slice(1),
            pack[k].map((row) => ({ row })),
          ),
        )}
        {group('Filtered words', excluded)}
      </section>
    )
  })
  return (
    <section>
      <h3>3. Review additions</h3>
      <p>
        Uncheck anything you want to leave out. Tick a filtered word to keep it. Use the word alone, for
        example chemise without la. Duplicates stay blocked.
      </p>
      <p>
        {preview.skipped.length} duplicates skipped. {preview.skipped.slice(0, 12).join(', ')}
      </p>
      {sections}
      <p role="status">{selected.size} selected for import</p>
      {!!packs.length && (
        <>
          <p>Only the checked entries will be saved or downloaded.</p>
          <SaveToRepo key={JSON.stringify(packs)} packs={packs}>
            Save to repository
          </SaveToRepo>
          <button className="outline" onClick={() => apply(packs)}>
            Add to this browser
          </button>
          <button className="outline" onClick={() => downloadPacks(packs)}>
            Download clean JSON
          </button>
        </>
      )}
    </section>
  )
}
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
  // Only send headings for sibling lessons to keep the prompt small.
  const outline = unit.core.map((j) => {
    const lesson = modules[j]
    const topics = [
      guideFor(j)[0],
      lesson.clinic?.[0],
      ...(lesson.importGrammar || []).map((r) => r[0]),
      ...lessonGrammar(j).map((g) => grammarSets[g][0]),
    ]
    if (lesson.type === 'verb') topics.push(focusedTense(j))
    return [
      j === i ? 'Selected' : 'Related',
      lesson.title,
      [...new Set(topics.filter(Boolean))].join(', '),
      lessonCulture(j).title,
    ].join(' | ')
  })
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
    'Write supplements only. Keep earlier grammar and Francophonie notes intact. Never copy, rewrite or replace the supplied material. If nothing new is appropriate, return [] for that section.',
    'Each grammar row has exactly seven strings in this order: short title, explanation in English, French sentence 1, English translation 1, French sentence 2, English translation 2, usage tip in English. Teach one new contrast with a common mistake. Only the explanation and tip support **bold** for key terms. No other Markdown inside the JSON.',
    'Put each complete example in its own French field immediately followed by its English translation. These pairs become Listen buttons, translated examples and practice questions. Use plain French with punctuation, no labels, quotation marks, blanks or formatting. Examples embedded in the explanation are not picked up.',
    'Grammar format example only (do not copy): ' +
      JSON.stringify([
        'A habitual action',
        'Use **le** with a weekday for a weekly habit.',
        'Je travaille le lundi.',
        'I work on Mondays.',
        'Je travaille lundi.',
        'I am working this Monday.',
        'Without **le**, lundi refers to a particular Monday.',
      ]),
    'Return one compact valid JSON object. Format it in a code block for easy copying. Use a single fenced code block marked json, double quotes, no trailing commas, no comments and no prose outside the block. Replace the sample fields, keep the numeric lesson and level. Use arrays of rows exactly as shown. Plain text, no HTML, pipes or embedded newlines. Use [] when empty.',
    JSON.stringify({
      lesson: i,
      level,
      words: [['French word without an article', 'English', 'tag']],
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
      culture: [['Title', 'English cultural explanation', 'French example', 'English translation']],
      grammar: [
        ['Title', 'Explanation', 'French 1', 'English 1', 'French 2', 'English 2', 'Usage note'],
      ],
    }),
    'Only include theme-specific content words. Allowed tags: m or f for singular nouns without an article (chemise, not la chemise), v for infinitives (including reflexives), adj for adjectives and adv for adverbs. Exclude articles, contractions, pronouns, determiners, prepositions and conjunctions even if frequent. Never label le, la, les, au, aux, du, des or similar forms as adjectives. Use them naturally in examples. Treat spaces and hyphens as equivalent when checking existing expressions such as petit déjeuner and petit-déjeuner. Keep phrases separate. Use infinitive idiom headings where possible. Each situation should invite the same example reply without revealing it.',
    'Current grammar: ' + JSON.stringify(grammar),
    'Unit sequence (lesson | grammar already covered | cultural topic). Avoid repeating these grammar points. Extend the selected lesson with one new application at its level.\n' +
      outline.join('\n'),
    'Existing Francophonie note: ' + guideText(culturalNote(i)),
    'Use the culture key for one new Francophonie note. Its last two fields form a French and English audio example, just like the grammar examples. Add one complementary cultural note about a concrete everyday situation from the French-speaking world. Explain unfamiliar terms. Avoid repeating existing notes or inventing facts. Return [] for culture if unsure.',
    'Write complete French sentences with natural word order and clear English translations for dictation, reading, translation, word ordering and missing-word games. Reuse the new content words. Do not include blanks.',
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
      setPreview({ ...result, version: Date.now() })
      setMessage('')
    } catch (e) {
      setPreview(null)
      setMessage(e.message)
    }
  }
  function apply(packs) {
    try {
      const existing = localStorage.getItem(importStorage)
      if (importWarning || existing !== initialPackText)
        throw Error('Local packs changed. Reload before importing.')
      localStorage.setItem(importStorage, JSON.stringify([...localPacks, ...packs]))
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
      {preview && <Review key={preview.version} preview={preview} apply={apply} />}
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
          <SaveToRepo packs={localPacks}>Save all local packs to repository</SaveToRepo>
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
  if (!localEditor) return null
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Developer panel</summary>
      {open && <Editor />}
    </details>
  )
}

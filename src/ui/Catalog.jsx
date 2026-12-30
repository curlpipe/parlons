import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Back, Icon, Sound } from './shared'

const revisions = { words: 0, expressions: 0, verbs: 0 }
const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export function refreshCatalog(kind) {
  revisions[kind]++
  listeners.forEach((listener) => listener())
}
function Select({ label, value, choices, change }) {
  return (
    <select aria-label={label} value={value} onChange={(event) => change(event.target.value)}>
      {choices.map((choice) => {
        const [id, text] = Array.isArray(choice) ? choice : [choice, choice]
        return (
          <option key={id} value={id}>
            {text}
          </option>
        )
      })}
    </select>
  )
}
function CourseFilters({ kind }) {
  const state = courseFilters[kind]
  const details = useRef(null)
  useEffect(() => {
    details.current.open = Object.values(courseFilters[kind]).some(Boolean)
  }, [kind])
  return (
    <details className="courseFilters" ref={details}>
      <summary>Course filters</summary>
      <div>
        {scopeControls(kind).map(([key, label, options]) => (
          <Select
            key={key}
            label={'Filter ' + kind + ' by ' + label}
            value={state[key] || ''}
            choices={[['', 'All ' + label + 's'], ...options]}
            change={(value) => setCourseFilter(kind, key, value)}
          />
        ))}
        <button className="link" onClick={() => setCourseFilter(kind)}>
          Clear course filters
        </button>
        {kind === 'expressions' && state.pack && (
          <small>
            Matches pack words and assigned verb forms in French examples from the same lesson.
          </small>
        )}
      </div>
    </details>
  )
}
function Filters({ kind }) {
  const refresh = (set) => (value) => {
    set(value)
    refreshLibrary(kind)
  }
  const words = kind === 'words'
  const isVerb = kind === 'verbs'
  const level = words ? wordLevel : isVerb ? verbLevel : refBand
  const setLevel = (value) => {
    if (words) wordLevel = value
    else if (isVerb) verbLevel = value
    else refBand = value
    if (isVerb) refreshLibrary(kind)
    else setCourseFilter(kind)
  }
  return (
    <>
      <div className="filters libraryFilters">
        {words ? (
          <Select
            label="Word group"
            value={libraryGroup}
            choices={['All words', 'Nouns', 'Adjectives', 'Adverbs', 'Verbs', 'Other']}
            change={refresh((value) => {
              libraryGroup = value
            })}
          />
        ) : isVerb ? (
          <Select
            label="Tense"
            value={tense}
            choices={['All tenses', ...tenseNames].map((t) => [t, tenseLabel(t)])}
            change={refresh((value) => {
              tense = value
            })}
          />
        ) : (
          <Select
            label="Expression type"
            value={refGroup}
            choices={['All types', 'Idioms', 'Expressions', 'Sentences']}
            change={refresh((value) => {
              refGroup = value
            })}
          />
        )}
        <Select
          label={(words ? 'Word' : isVerb ? 'Verb' : 'Expression') + ' level'}
          value={level}
          choices={['All levels', ...levels]}
          change={setLevel}
        />
        {isVerb ? (
          <Select
            label="Verb ending"
            value={verbFamily}
            choices={['All endings', '-er', '-ir', '-re', '-oir']}
            change={refresh((value) => {
              verbFamily = value
            })}
          />
        ) : (
          <Select
            label={'Filter ' + kind + ' by confidence'}
            value={confidenceFilter[kind]}
            choices={Object.entries({ all: 'All confidence levels', ...confidenceLabels })}
            change={refresh((value) => {
              confidenceFilter[kind] = value
            })}
          />
        )}
        <Select
          label={'Sort ' + kind}
          value={libraryOrder[kind]}
          choices={Object.entries(librarySorts).filter(
            ([key]) => !isVerb || !['new', 'confidence', '-confidence'].includes(key),
          )}
          change={(value) => setLibrarySort(kind, value)}
        />
        <input
          type="search"
          aria-label={'Find ' + (words ? 'a word' : isVerb ? 'a verb' : 'an expression')}
          placeholder={
            words
              ? 'Search French or English'
              : isVerb
                ? 'Search French or English'
                : 'Search the collection'
          }
          value={words ? libraryQuery : isVerb ? verbSearch : refQuery}
          onChange={(event) => {
            const value = event.target.value
            if (words) libraryQuery = value
            else if (isVerb) verbSearch = value
            else refQuery = value
            refreshLibrary(kind)
          }}
        />
      </div>
      {!isVerb && <CourseFilters kind={kind} />}
    </>
  )
}
function LevelBadge({ card }) {
  return levels.includes(card.level) && <span className="cefr">{card.level}</span>
}
function AccuracyBars({ id }) {
  const { right, total, level } = confidence(id)
  const detail = total
    ? right + ' of ' + total + ' correct (' + Math.round((100 * right) / total) + '%)'
    : 'No attempts yet'
  const label = 'Confidence · ' + confidenceLabels[level] + ' · ' + detail
  return (
    <span className="accuracyBars" data-confidence={level} role="img" title={label} aria-label={label}>
      <i />
      <i />
      <i />
    </span>
  )
}
function CardEntry({ id, expression }) {
  const card = cards[id]
  return (
    <div className="entry libraryEntry">
      <Sound text={card.fr} />
      <div className="grow">
        <div className="wordHeading">
          <b lang="fr">
            {card.fr}
            {card.gender && ' (' + card.gender + ')'}
          </b>
          <span className="libraryMeta">
            <LevelBadge card={card} />
            {expression && <small>{expression.type}</small>}
            <AccuracyBars id={id} />
          </span>
        </div>
        <p>{card.en.join(' · ')}</p>
        {expression?.example && <p>{expression.example}</p>}
        {card.module != null && <small className="librarySource">{lessonSource(card.module)}</small>}
      </div>
      <div className="libraryAction">
        {expression ? (
          <button className="link" onClick={() => practiceExpression(expression.index)}>
            Practise
          </button>
        ) : db.seen[id] ? (
          <Icon name="CircleCheck" />
        ) : (
          <button
            className="link"
            onClick={() => {
              collect(id)
              save()
              refreshCatalog('words')
            }}
          >
            <Icon name="Plus" size={16} /> Add
          </button>
        )}
      </div>
    </div>
  )
}
function VerbEntry({ entry, rows }) {
  const [opened, setOpened] = useState(false)
  return (
    <details
      className="verbEntry"
      data-key={entry.key}
      onToggle={(event) => {
        if (event.currentTarget.open) setOpened(true)
      }}
    >
      <summary>
        <span className="grow">
          <span className="wordHeading">
            <b lang="fr">{entry.verb}</b>
            <LevelBadge card={cards[entry.key]} />
          </span>
          <span>{[...entry.meanings].join(' · ')}</span>
        </span>
      </summary>
      {opened &&
        rows.flatMap((row) => {
          const forms = conjugated(row)
          return forms.length ? (
            <section key={row.tense}>
              <div className="verbTitle">
                <h3>{tenseLabel(row.tense)}</h3>
                <button className="link" onClick={() => practiseTables(verbLesson, [row])}>
                  Practise
                </button>
              </div>
              <div className="verbForms">
                {forms.map((form) => (
                  <button key={form.id} className="outline" lang="fr" onClick={() => speak(form.fr)}>
                    <Icon name="Volume2" size={16} />
                    {form.fr}
                  </button>
                ))}
              </div>
            </section>
          ) : (
            []
          )
        })}
    </details>
  )
}
const descriptions = {
  words: [
    'Word library',
    () => libraryKeys.length + ' entries · Search by French, English or context.',
    () => libraryBack(),
  ],
  expressions: [
    'Expressions & sentences',
    () => 'Search French text, English meanings or lesson titles. Levels are suggested study bands.',
    () => refBack(),
  ],
  verbs: [
    'Conjugation',
    () =>
      verbLesson < 0
        ? 'Choose a tense or open a verb to practise a single table.'
        : modules[verbLesson].title,
    () => conjugationBack(),
  ],
}
function Results({ kind, items }) {
  const trigger = useRef(null)
  const [count, setCount] = useState(loaded[kind])
  const more = () => {
    loaded[kind] += 50
    setCount(loaded[kind])
  }
  useEffect(() => {
    const button = trigger.current
    if (!button || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) more()
      },
      { rootMargin: '400px' },
    )
    observer.observe(button)
    return () => observer.disconnect()
  }, [count])
  if (!items.length) return <p role="status">No matches. Try changing the filters or search.</p>
  const noun = kind === 'words' ? 'word' : kind === 'verbs' ? 'verb' : 'result'
  function startPractice() {
    if (kind === 'words') mixedDeck(-2)
    else if (kind === 'verbs')
      practiseTables(
        verbLesson,
        items.flatMap((item) => verbRows(verbLesson, item)),
      )
    else
      practiseCards(
        items.map((item) => item.key),
        descriptions.expressions[0],
      )
  }
  return (
    <>
      <div className="libraryActions">
        <span role="status">
          {items.length} {noun}
          {items.length === 1 ? '' : 's'}
        </span>
        <button className="btn" onClick={startPractice}>
          {kind === 'verbs' ? 'Practise tables' : 'Practise results'}
        </button>
      </div>
      <article className="libraryList">
        {items
          .slice(0, count)
          .map((item) =>
            kind === 'words' ? (
              <CardEntry key={item} id={item} />
            ) : kind === 'verbs' ? (
              <VerbEntry key={item.key} entry={item} rows={verbRows(verbLesson, item)} />
            ) : (
              <CardEntry key={item.key} id={item.key} expression={item} />
            ),
          )}
      </article>
      {items.length > count && (
        <button ref={trigger} className="link" onClick={more}>
          Load more {noun}s
        </button>
      )}
    </>
  )
}
export function Catalog({ kind }) {
  const revision = useSyncExternalStore(subscribe, () => revisions[kind])
  const items = useMemo(
    () =>
      sortedLibrary(
        kind === 'words' ? selection() : kind === 'verbs' ? verbSelection() : expressionSelection(),
        kind,
      ),
    [kind, revision],
  )
  const [title, subtitle, back] = descriptions[kind]
  return (
    <>
      <Back onClick={back} />
      <h1>{title}</h1>
      <p>{subtitle()}</p>
      <Filters kind={kind} />
      <section id="results">
        <Results key={revision} kind={kind} items={items} />
      </section>
    </>
  )
}

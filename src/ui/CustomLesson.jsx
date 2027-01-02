import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AccuracyBars, Icon } from './shared'

const contentKinds = {
  word: ['Vocabulary packs', 'Layers'],
  verb: ['Conjugations', 'Languages'],
  idiom: ['Idioms', 'Quote'],
  sentence: ['Sentences', 'MessagesSquare'],
  expression: ['Expressions', 'MessageCircle'],
}
const descriptions = [
  'Translate written French into English.',
  'Listen and type what you hear.',
  'Translate an English prompt into French.',
  'Say the French aloud and compare with the model.',
  'Pick the correct translation.',
  'Fill in French and English verb forms by subject.',
  'Put the French words in order.',
  'Identify a noun’s gender.',
]
const customPath = '/practice/custom'
export function newBuilder(search = '') {
  const model = {
    address: customPath + search,
    step: 0,
    source: 'tables',
    locked: false,
    selected: new Set(),
    size: limit(),
    kinds: [],
    types: modes.map((_, i) => i),
    search: '',
    confidence: 'all',
    expanded: new Map(),
    verb: 'all',
    tense: 'All tenses',
  }
  const params = new URLSearchParams(search)
  model.kinds = Object.keys(contentKinds).filter((kind) =>
    params.get('areas')?.split(',').includes(kind),
  )
  if (!model.kinds.length) return model
  model.step = 3
  model.source = params.get('by') === 'lessons' ? 'lessons' : 'tables'
  model.locked = params.get('locked') === '1'
  const size = Number(params.get('size'))
  if (sessionSizes.includes(size)) model.size = size
  if (params.has('types')) {
    const types = params.get('types').split(',')
    model.types = model.types.filter((type) => types.includes(String(type)))
  }
  const verb = params.get('verb')
  if (verb === 'all' || (verb && [...getVerbCatalog().values()].some((entry) => entry.key === verb)))
    model.verb = verb
  const tense = params.get('tense')
  if (tenseNames.includes(tense)) model.tense = tense
  const validLessons = new Set(path)
  for (const value of (params.get('content') || '').split(',')) {
    const [id, mask] = value.split('.')
    if (!/^\d+$/.test(id) || !validLessons.has(Number(id)) || !/^[a-f0-9]{1,16}$/.test(mask)) continue
    const bits = BigInt('0x' + mask)
    activities(Number(id)).forEach((group, index) => {
      if (bits & (1n << BigInt(index))) model.selected.add(group)
    })
  }
  return model
}
function customAddress(model) {
  const params = new URLSearchParams({
    areas: model.kinds.join(','),
    types: model.types.join(','),
    size: model.size,
  })
  if (model.locked) params.set('locked', '1')
  if (model.source === 'lessons') params.set('by', 'lessons')
  if (model.verb) params.set('verb', model.verb)
  if (model.tense !== 'All tenses') params.set('tense', model.tense)
  const selected = path.flatMap((id) => {
    const bits = activities(id).reduce(
      (mask, group, index) => (model.selected.has(group) ? mask | (1n << BigInt(index)) : mask),
      0n,
    )
    return bits ? [id + '.' + bits.toString(16)] : []
  })
  if (selected.length) params.set('content', selected.join(','))
  return customPath + '?' + params
}
function ShareCustom({ model }) {
  const [copied, setCopied] = useState(false)
  const [fallback, setFallback] = useState('')
  async function copyLink() {
    const url = Parlons.shareUrl(customAddress(model))
    try {
      await navigator.clipboard.writeText(url)
      setFallback('')
      setCopied(true)
    } catch {
      setFallback(url)
      setCopied(false)
    }
  }
  return (
    <>
      <button className="outline" onClick={copyLink}>
        {copied ? 'Link copied' : 'Copy link'}
      </button>
      <span className="sr" role="status">
        {copied ? 'Custom lesson link copied.' : ''}
      </span>
      {fallback && (
        <input
          aria-label="Custom lesson link"
          readOnly
          value={fallback}
          onFocus={(event) => event.target.select()}
        />
      )}
    </>
  )
}
function Check({ title, detail, icon, checked, mixed = false, change, name, rate }) {
  const input = useRef(null)
  useLayoutEffect(() => {
    input.current.indeterminate = mixed
  }, [mixed])
  return (
    <label className="builderCheck">
      <input ref={input} type="checkbox" aria-label={name} checked={checked} onChange={change} />
      {icon && <Icon name={icon} size={16} />}
      <span>
        {title}
        {detail && <small>{detail}</small>}
      </span>
      {rate !== undefined && <AccuracyBars rate={rate} />}
    </label>
  )
}
function Branch({ node, expanded, toggle, searching, checked, select, indicators, children }) {
  const count = node.groups.filter(checked).length
  const open = searching || expanded.get(node.id) === true
  return (
    <li className="contentBranch">
      <div className="branchLine">
        <button
          className="link treeToggle"
          aria-label={(open ? 'Collapse ' : 'Expand ') + node.title}
          aria-expanded={open}
          onClick={() => toggle(node.id, open)}
          disabled={searching}
        >
          <Icon name="ChevronRight" size={16} />
        </button>
        <Check
          title={node.title}
          name={node.title}
          rate={indicators.branches.get(node.id)}
          checked={count === node.groups.length}
          mixed={count > 0 && count < node.groups.length}
          change={() => select(node.groups, count !== node.groups.length)}
        />
        <small>
          {count}/{node.groups.length}
        </small>
      </div>
      {open && children}
    </li>
  )
}
function contentIndicators() {
  const areas = new Map()
  const today = day()
  for (const answer of db.log) {
    if (answer.day <= today)
      collectLessonConfidence(areas, answer, answer.lesson ?? cards[answer.k]?.module)
  }
  const lessons = new Map(path.map((id) => [id, lessonConfidenceSummary(id, areas).average]))
  const branches = new Map([...lessons].map(([id, rate]) => ['lesson-' + id, rate]))
  for (const unit of units)
    branches.set('unit-' + unit.id, averageConfidence(unit.core.map((id) => lessons.get(id))))
  for (const [index, level] of levels.entries())
    branches.set(level, averageConfidence(bands()[index].map((id) => lessons.get(id))))
  const activities = new Map()
  let forms
  function activity(group) {
    if (!activities.has(group)) {
      const rates = group.items.map((item) => {
        if (!item.form) return confidence(item.k).rate
        forms ??= conjugationOverview().forms
        return forms.get(formConfidenceKey(item.form))?.rate ?? null
      })
      activities.set(group, averageConfidence(rates))
    }
    return activities.get(group)
  }
  return { branches, activity }
}
function buildTree(locked, kinds) {
  const allowed = locked ? new Set(path) : new Set(path.filter(available))
  return levels.flatMap((level, index) => {
    const children = units
      .filter((unit) => unit.level === index + 1)
      .flatMap((unit) => {
        const lessons = unit.core
          .filter((id) => allowed.has(id))
          .map((id) => ({
            id: 'lesson-' + id,
            title: lessonSource(id),
            groups: activities(id).filter((group) => kinds.includes(group.kind)),
            locked: !available(id),
          }))
          .filter((lesson) => lesson.groups.length)
        return lessons.length
          ? [
              {
                id: 'unit-' + unit.id,
                title: unit.title,
                children: lessons,
                groups: lessons.flatMap((lesson) => lesson.groups),
              },
            ]
          : []
      })
    return children.length
      ? [
          {
            id: level,
            title: level,
            children,
            groups: children.flatMap((unit) => unit.groups),
          },
        ]
      : []
  })
}
function matchingTree(nodes, query, accept, context = '', ancestorMatches = !query) {
  return nodes.flatMap((node) => {
    const text = context + ' ' + node.title
    const matches = ancestorMatches || lookupText(text).includes(query)
    if (matches && !accept) return [node]
    if (node.children) {
      const children = matchingTree(node.children, query, accept, text, matches)
      if (!children.length) return []
      return [
        { ...node, children, groups: accept ? children.flatMap((child) => child.groups) : node.groups },
      ]
    }
    const visible = node.groups.filter(
      (group) =>
        (matches || lookupText(text + ' ' + group.title).includes(query)) && (!accept || accept(group)),
    )
    return visible.length ? [{ ...node, visible, groups: accept ? visible : node.groups }] : []
  })
}
function ContentTree({ tree, ...props }) {
  return (
    <ul className="packPicker contentTree">
      {tree.map((level) => (
        <Branch key={level.id} node={level} {...props}>
          <ul>
            {level.children.map((unit) => (
              <Branch key={unit.id} node={unit} {...props}>
                <ul>
                  {unit.children.map((lesson) => (
                    <Branch key={lesson.id} node={lesson} {...props}>
                      <div className="lessonChoices">
                        {lesson.locked && (
                          <small>
                            <Icon name="Lock" size={13} /> Locked in the course
                          </small>
                        )}
                        {[true, false].map((vocab) => {
                          const groups = (lesson.visible ?? lesson.groups).filter(
                            (group) => (group.kind === 'word') === vocab,
                          )
                          return groups.length ? (
                            <section key={String(vocab)}>
                              <h3>{vocab ? 'Vocabulary packs' : 'Other activities'}</h3>
                              <div className="activityChoices">
                                {groups.map((group) => (
                                  <Check
                                    key={group.kind + group.title}
                                    title={group.title + (group.optional ? ' · Optional' : '')}
                                    name={group.title}
                                    rate={props.indicators.activity(group)}
                                    icon={contentKinds[group.kind][1]}
                                    checked={props.checked(group)}
                                    change={() => props.select([group], !props.checked(group))}
                                  />
                                ))}
                              </div>
                            </section>
                          ) : null
                        })}
                      </div>
                    </Branch>
                  ))}
                </ul>
              </Branch>
            ))}
          </ul>
        </Branch>
      ))}
    </ul>
  )
}
const steps = ['Practice areas', 'Lesson content', 'Question types', 'Review session']
function TableContent({ model, update, verbs }) {
  const unavailable =
    model.verb !== 'all' && !verbs.some((entry) => entry.key === model.verb)
      ? cards[model.verb]?.fr
      : null
  return (
    <div className="builderActions tableContent">
      <label>
        Verb
        <select
          aria-label="Verb"
          value={model.verb}
          onChange={(event) => update({ verb: event.target.value })}
        >
          <option value="all">All available verbs</option>
          {unavailable && (
            <option value={model.verb} disabled>
              {unavailable} (locked)
            </option>
          )}
          {verbs.map(({ key, verb }) => (
            <option key={key} value={key}>
              {verb}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tense
        <select
          aria-label="Tense"
          value={model.tense}
          onChange={(event) => update({ tense: event.target.value })}
        >
          {['All tenses', ...tenseNames].map((tense) => (
            <option key={tense} value={tense}>
              {tenseLabel(tense)}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
export function CustomLesson({ model }) {
  const [, render] = useState(0)
  const heading = useRef(null)
  const moveFocus = useRef(false)
  const { step, kinds, locked, source } = model
  function update(change) {
    Object.assign(model, change)
    render((version) => version + 1)
  }
  useLayoutEffect(() => {
    if (moveFocus.current) heading.current?.focus()
    moveFocus.current = false
  }, [step])
  function goTo(next) {
    moveFocus.current = true
    update({ step: next })
  }
  const hasVerbs = kinds.includes('verb')
  const useTables = hasVerbs && source === 'tables'
  const [verbLoad, setVerbLoad] = useState('')
  const [retry, setRetry] = useState(0)
  const formsReady = coursePartReady('verbs')
  useEffect(() => {
    if (!useTables || step === 0 || formsReady) return
    let active = true
    setVerbLoad('loading')
    loadCoursePart('verbs').then(
      () => {
        if (active) setVerbLoad('ready')
      },
      () => {
        if (active) setVerbLoad('error')
      },
    )
    return () => {
      active = false
    }
  }, [useTables, step, formsReady, retry])
  const lessonKinds = useMemo(
    () => (useTables ? kinds.filter((kind) => kind !== 'verb') : kinds),
    [kinds, useTables],
  )
  const tree = useMemo(() => buildTree(locked, lessonKinds), [locked, lessonKinds])
  const groups = useMemo(() => tree.flatMap((node) => node.groups), [tree])
  const groupModes = useMemo(
    () => new Map(groups.map((group) => [group, new Set(group.items.flatMap(availableModes))])),
    [groups],
  )
  const verbs = useMemo(() => {
    if (!useTables) return []
    const unlocked = new Set(
      path.filter(available).flatMap((id) => modules[id].keys.map((key) => cards[key].fr)),
    )
    return [...getVerbCatalog().values()]
      .filter((entry) => locked || unlocked.has(entry.verb))
      .sort((a, b) => frenchOrder.compare(a.verb, b.verb))
  }, [useTables, locked])
  const verb = verbs.find((entry) => entry.key === model.verb)
  const references = useMemo(() => {
    if (!useTables || !formsReady || (!verb && model.verb !== 'all')) return []
    const tenses = model.tense === 'All tenses' ? tenseNames : [model.tense]
    return (verb ? [verb] : verbs).flatMap(({ key, verb }) =>
      tenses.flatMap((tense) => {
        const items = conjugationItems([{ key, verb, tense }])
        return items.length
          ? [{ kind: 'verb', title: verb + ' · ' + tenseLabel(tense), items, total: items.length }]
          : []
      }),
    )
  }, [useTables, formsReady, verb, verbs, model.tense, model.verb])
  const checked = (group) => model.selected.has(group)
  const selected = groups.filter(checked)
  const referenceModes = new Set(references.length ? availableModes(references[0].items[0]) : [])
  const supported = new Set(selected.flatMap((group) => [...groupModes.get(group)]))
  for (const type of referenceModes) supported.add(type)
  const types = model.types.filter((type) => supported.has(type))
  const playable = selected.filter((group) => types.some((type) => groupModes.get(group).has(type)))
  const selectedReferences = types.some((type) => referenceModes.has(type)) ? references : []
  const needsLocked =
    !locked &&
    ((useTables && model.verb !== 'all' && !verb) ||
      [...model.selected].some((group) => lessonKinds.includes(group.kind) && !available(group.i)))
  const ready =
    !needsLocked && (!useTables || formsReady) && (playable.length > 0 || selectedReferences.length > 0)
  const query = lookupText(model.search.trim())
  const indicators = useMemo(
    () => (step === 1 && lessonKinds.length ? contentIndicators() : null),
    [step, lessonKinds.length],
  )
  const filtering = model.confidence !== 'all'
  const accepts = filtering
    ? (group) => {
        const level = confidenceLevel(indicators.activity(group))
        return model.confidence === 'needs-practice'
          ? level === 'weak' || level === 'unknown'
          : level === model.confidence
      }
    : null
  const visible = step === 1 ? matchingTree(tree, query, accepts) : []
  const bulkGroups = filtering ? visible.flatMap((node) => node.groups) : groups
  function select(list, include) {
    const selected = new Set(model.selected)
    for (const group of list) {
      if (include) selected.add(group)
      else selected.delete(group)
    }
    update({ selected })
  }
  function toggle(id, open) {
    update({ expanded: new Map(model.expanded).set(id, !open) })
  }
  const toggleValue = (list, value) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
  return (
    <div className="builder">
      <h1>Custom lesson</h1>
      <ol className="wizardSteps" aria-label="Custom lesson steps">
        {steps.map((title, index) => (
          <li key={title} aria-current={step === index ? 'step' : undefined}>
            {index + 1}. {title}
          </li>
        ))}
      </ol>
      <article className="builderPanel">
        <h2 tabIndex={-1} ref={heading}>
          {steps[step]}
        </h2>
        {useTables && step > 0 && !formsReady && (
          <p role="status">
            {verbLoad === 'error' ? (
              <>
                Conjugation tables could not load.{' '}
                <button className="link" onClick={() => setRetry(retry + 1)}>
                  Try again
                </button>
              </>
            ) : (
              <progress aria-label="Loading conjugation tables" />
            )}
          </p>
        )}
        {step === 0 && (
          <div className="activityChoices" role="group" aria-label="Practice areas">
            {Object.entries(contentKinds).map(([kind, [label, icon]]) => (
              <Check
                key={kind}
                title={kind === 'word' ? 'Vocabulary' : label}
                icon={icon}
                checked={kinds.includes(kind)}
                change={() => update({ kinds: toggleValue(kinds, kind) })}
              />
            ))}
          </div>
        )}
        {step === 1 && (
          <>
            <div className="builderActions">
              {hasVerbs && (
                <label className="tableContent">
                  Choose conjugations by
                  <select value={source} onChange={(event) => update({ source: event.target.value })}>
                    <option value="lessons">Course lessons</option>
                    <option value="tables">Verb and tense</option>
                  </select>
                </label>
              )}
              <Check
                title="Include locked lessons"
                checked={locked}
                change={() => update({ locked: !locked })}
              />
            </div>
            {useTables && <TableContent model={model} update={update} verbs={verbs} />}
            {!!lessonKinds.length && (
              <>
                <div className="builderActions">
                  <input
                    type="search"
                    aria-label="Find lesson content"
                    placeholder="Search levels, lessons or activities"
                    value={model.search}
                    onChange={(event) => update({ search: event.target.value })}
                  />
                  <label className="tableContent">
                    Confidence
                    <select
                      aria-label="Activity confidence"
                      value={model.confidence}
                      onChange={(event) => update({ confidence: event.target.value })}
                    >
                      <option value="all">All confidence levels</option>
                      <option value="needs-practice">Weak or unknown</option>
                      {Object.entries(confidenceLabels).map(([id, label]) => (
                        <option key={id} value={id}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="link"
                    disabled={!bulkGroups.length}
                    onClick={() => select(bulkGroups, true)}
                  >
                    {filtering ? 'Select matches' : 'Select all'}
                  </button>
                  <button
                    className="link"
                    disabled={!bulkGroups.some(checked)}
                    onClick={() => select(bulkGroups, false)}
                  >
                    {filtering ? 'Clear matches' : 'Clear selection'}
                  </button>
                </div>
                {visible.length ? (
                  <ContentTree
                    tree={visible}
                    indicators={indicators}
                    expanded={model.expanded}
                    toggle={toggle}
                    searching={!!query}
                    checked={checked}
                    select={select}
                  />
                ) : (
                  <p>
                    {query || filtering
                      ? 'No lesson content matches your search.'
                      : 'No available lessons contain these practice areas.'}
                  </p>
                )}
              </>
            )}
          </>
        )}
        {step === 2 && (
          <>
            {supported.size > 1 && (
              <div className="builderActions typeShortcuts">
                <button className="link" onClick={() => update({ types: modes.map((_, i) => i) })}>
                  All question types
                </button>
                <button className="link" onClick={() => update({ types: [] })}>
                  Clear question types
                </button>
              </div>
            )}
            <div className="options">
              {modes.map(
                (mode, i) =>
                  supported.has(i) && (
                    <Check
                      key={mode}
                      title={mode}
                      detail={descriptions[i]}
                      checked={types.includes(i)}
                      change={() => update({ types: toggleValue(model.types, i) })}
                    />
                  ),
              )}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            {ready && (
              <>
                {!!selectedReferences.length && (
                  <p>
                    {verb?.verb ?? 'All available verbs'} · {tenseLabel(model.tense)}
                  </p>
                )}
                {!!playable.length && (
                  <p>
                    {playable.length}
                    {playable.length === 1 ? ' lesson activity' : ' lesson activities'}
                  </p>
                )}
                <p>{types.map((type) => modes[type]).join(' · ')}</p>
              </>
            )}
            {needsLocked && (
              <Check
                title="Include locked content from this selection"
                checked={locked}
                change={() => update({ locked: true })}
              />
            )}
            {!ready && !needsLocked && (!useTables || formsReady) && (
              <p>Go back to choose content and question types for this session.</p>
            )}
            <label className="tableContent sessionLength">
              Session length
              <select
                aria-label="Session length"
                value={model.size}
                onChange={(event) => update({ size: Number(event.target.value) })}
              >
                {sessionSizes.map((size) => (
                  <option key={size} value={size}>
                    {size} questions
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        <div className="builderActions builderFinish">
          {step > 0 && (
            <button className="outline" onClick={() => goTo(step - 1)}>
              Back
            </button>
          )}
          {step < 3 ? (
            <button
              className="btn"
              disabled={
                step === 0
                  ? !kinds.length
                  : step === 1
                    ? (useTables && !formsReady) || (!selected.length && !references.length)
                    : !types.length
              }
              onClick={() => goTo(step + 1)}
            >
              Continue
            </button>
          ) : (
            <button
              className="btn"
              disabled={!ready}
              onClick={() => practiseCustom(playable, types, selectedReferences, model.size)}
            >
              Start custom lesson
            </button>
          )}
          {step === 3 && ready && <ShareCustom model={model} />}
        </div>
      </article>
    </div>
  )
}

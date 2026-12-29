import { useMemo, useState } from 'react'

export function CustomLesson() {
  const [manual, setManual] = useState(null)
  const unlocked = useMemo(() => path.filter(available), [])
  const catalog = useMemo(
    () =>
      new Map(
        unlocked
          .flatMap(activities)
          .map((group) => [group, new Set(group.items.flatMap(availableModes))]),
      ),
    [unlocked],
  )
  const [types, setTypes] = useState([])
  const [search, filter] = useState('')
  const change = (list, v, set) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  const scope = manual ?? [...catalog.keys()]
  const supported = new Set(scope.flatMap((group) => [...catalog.get(group)]))
  const selected = types.length
    ? scope.filter((group) => types.some((t) => catalog.get(group).has(t)))
    : (manual ?? [])
  const groups = manual ?? selected
  function setGroups(list) {
    setManual(list.length ? list : null)
    if (!list.length) setTypes([])
  }
  const checked = new Set(groups)
  return (
    <>
      <h1>Custom lesson</h1>
      <article className="builder">
        <h3>Question types</h3>
        <p>
          Choose a type first to include all compatible unlocked content, or choose decks for guided
          practice.
        </p>
        <div className="options">
          {modes.map((m, n) => (
            <label key={m}>
              <input
                type="checkbox"
                disabled={!supported.has(n) && !types.includes(n)}
                checked={types.includes(n)}
                onChange={() => change(types, n, setTypes)}
              />
              {m}
            </label>
          ))}
        </div>

        <h2>Choose lesson content</h2>
        <input
          type="search"
          aria-label="Find unlocked decks"
          placeholder="Search lessons or decks"
          value={search}
          onChange={(e) => filter(e.target.value)}
        />
        <div className="builderActions">
          {' '}
          <button
            className="btn"
            disabled={!selected.length}
            onClick={() => practise(selected, 'Custom lesson', types.length ? types : null)}
          >
            Start · {selected.length} selected
          </button>
          <button className="link" onClick={() => setGroups([])}>
            Clear selection
          </button>
        </div>
        <div className="packPicker">
          {unlocked.map((i) => {
            const name =
              levels[pathLevel(i)] +
              ' · ' +
              unitOf(i).number +
              '.' +
              (unitOf(i).core.indexOf(i) + 1) +
              ' · ' +
              modules[i].title
            const list = activities(i).filter((a) =>
              (name + ' ' + a.title).toLowerCase().includes(search.trim().toLowerCase()),
            )
            const allSelected = list.every((a) => checked.has(a))
            return list.length ? (
              <section key={i}>
                <b>{name}</b>{' '}
                <button
                  className="link"
                  onClick={() =>
                    setGroups(
                      allSelected
                        ? groups.filter((a) => !list.includes(a))
                        : [...new Set([...groups, ...list])],
                    )
                  }
                >
                  {allSelected ? 'Deselect all' : 'Select all'}
                </button>
                <div>
                  {list.map((a) => (
                    <label key={a.kind + a.title}>
                      <input
                        type="checkbox"
                        checked={checked.has(a)}
                        onChange={() => change(groups, a, setGroups)}
                      />
                      {a.title}
                    </label>
                  ))}
                </div>
              </section>
            ) : null
          })}
        </div>
      </article>
    </>
  )
}

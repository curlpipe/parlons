import { Practice, Results, setSpeech } from './ui/Practice'
import { useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { createBrowserRouter, createMemoryRouter, Link, RouterProvider } from 'react-router-dom'
import { routes, oldAddress } from './routes'
import { Settings } from './ui/Settings'
import { CustomLesson, newBuilder } from './ui/CustomLesson'
import { Learn } from './ui/Learn'
import { Library } from './ui/Library'
import { Lesson } from './ui/Lesson'
import { Statistics } from './ui/Statistics'
import { Icon } from './ui/shared'
import { Catalog, refreshCatalog } from './ui/Catalog'
import { Deck, Exam, GlobalDeck, Placement, PlacementQuestion } from './ui/Secondary'
import { ConjiTable } from './ui/ConjiTable'
export { mountTutorial } from './ui/Tutorial'
export { changed, readProgress, saveProgress, flushProgress, download } from './storage/progress'

const file = location.protocol === 'file:'
const welcome = file ? 'index.html' : '/'
const tabs = ['/learn', '/library', '/statistics', '/practice/settings']
export function openCustom(model, search = '') {
  model ??= newBuilder(search)
  stopSound()
  page = 0
  remember(() => openCustom(model), model.address)
  display(<CustomLesson model={model} />)
}
export const showSettings = () => display(<Settings />)
export function settings() {
  stopSound()
  page = 3
  remember(settings, '/practice/settings')
  showSettings()
}
let router
let current = { version: 0 }
const listeners = new Set()
function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export function announceProgressImport(lessons, answers) {
  current = { ...current, notice: { lessons, answers } }
}
function dismissImportNotice() {
  current = { ...current, notice: null }
  listeners.forEach((fn) => fn())
}
function Shell() {
  const screen = useSyncExternalStore(subscribe, () => current)
  const { notice } = screen
  return (
    <>
      <button className="skipContent" onClick={() => document.querySelector('main').focus()}>
        Skip to content
      </button>
      <aside>
        <div className="brand">
          <i />
          Parlons
        </div>
        <nav>
          {pages.map((name, i) => (
            <Link
              key={name}
              to={tabs[i]}
              aria-current={screen.tab === i ? 'page' : undefined}
              className={screen.tab === i ? 'active' : ''}
            >
              <Icon name={pageIcons[i]} />
              {name}
            </Link>
          ))}
        </nav>
        <footer>
          <a href={welcome}>About Parlons ↗</a>
        </footer>
      </aside>
      <main tabIndex={-1} key={screen.version}>
        {notice && (
          <div className="between importNotice">
            <span role="status">
              Backup loaded · {notice.lessons.toLocaleString()} completed lessons ·{' '}
              {notice.answers.toLocaleString()} answers
            </span>
            <Link to="/statistics" onClick={dismissImportNotice}>
              View statistics
            </Link>
            <button className="link" aria-label="Dismiss import message" onClick={dismissImportNotice}>
              <Icon name="X" />
            </button>
          </div>
        )}
        {screen.component}
      </main>
    </>
  )
}

// Exercise controllers focus inputs and play audio once the screen is committed.
function display(component) {
  current = { ...current, component, tab: page, version: current.version + 1 }
  flushSync(() => listeners.forEach((fn) => fn()))
  window.scrollTo(0, 0)
}
export function showHome() {
  display(<Learn picks={dailyPicks()} />)
  // Warm the level after committing Learn so the next lesson can open immediately.
  loadCoursePart('level-' + (level + 1)).catch(() => {})
}
export const showLibrary = () => display(<Library />)
export function showStatistics() {
  const show = () => display(<Statistics />)
  if (Object.keys(db.history).some((id) => id.startsWith('conj:'))) return withCoursePart('verbs', show)
  show()
}
export const showLesson = (id) =>
  withCoursePart('level-' + (pathLevel(id) + 1), () => display(<Lesson id={id} />))
export const showCatalog = (kind) => display(<Catalog kind={kind} />)
export const updateLibrary = (kind) => flushSync(() => refreshCatalog(kind))
export const showDeck = (id, kind, items) => display(<Deck id={id} kind={kind} items={items} />)
export const showGlobalDeck = (plan) => display(<GlobalDeck plan={plan} />)
export const showExam = (band) => display(<Exam band={band} />)
export const showPlacement = (resultOnly) => display(<Placement resultOnly={resultOnly} />)
export const showPlacementQuestion = (q, index, choices) =>
  display(<PlacementQuestion q={q} index={index} choices={choices} />)
export const showConjiTable = (q) => display(<ConjiTable q={q} />)

let dispatching = false
export function shareUrl(url) {
  return file ? new URL('#' + url, location.href).href : new URL(url, location.href).href
}
export function visit(url, replace = false) {
  const loc = router.state.location
  if (loc.pathname + loc.search === url) return
  // Screen functions already render their destination. Only external navigation
  // (links, direct visits, history traversal) needs the router to dispatch it.
  if (file && replace) history.replaceState(null, '', shareUrl(url))
  router.navigate(url, { replace: dispatching || replace, state: { rendered: true } })
}
function dispatch(state) {
  const match = state.matches.at(-1)
  const { tab, open } = match.route.handle
  page = tab
  renderer = tab === 1 ? decks : home
  dispatching = true
  try {
    open(match.params, state.location)
  } finally {
    dispatching = false
  }
}
export function mount() {
  const config = routes.map(([path, tab, open]) => ({ path, element: <Shell />, handle: { tab, open } }))
  if (!file && location.pathname === '/app.html') history.replaceState(null, '', oldAddress())
  router = file
    ? createMemoryRouter(config, { initialEntries: [oldAddress()] })
    : createBrowserRouter(config)
  const root = createRoot(document.getElementById('app'))
  flushSync(() => root.render(<RouterProvider router={router} />))
  let last
  router.subscribe((state) => {
    if (state.navigation.state !== 'idle' || last === state.location.key) return
    last = state.location.key
    if (state.historyAction !== 'POP' && state.location.state?.rendered) return
    queueMicrotask(() => {
      if (last === state.location.key) dispatch(state)
    })
  })
  dispatch(router.state)
}

export const updateSpeech = (change) => flushSync(() => setSpeech(change))
export const showPractice = (q, result) => {
  setSpeech(null)
  display(<Practice q={q} result={result} />)
}
export const showResults = (message) => display(<Results message={message} />)

import { Practice, Results } from './ui/Practice'
import { useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { createBrowserRouter, createMemoryRouter, Link, RouterProvider } from 'react-router-dom'
import { routes, oldAddress } from './routes'
import { Settings } from './ui/Settings'
import { CustomLesson } from './ui/CustomLesson'
import { Learn } from './ui/Learn'
import { Library } from './ui/Library'
import { Lesson } from './ui/Lesson'
import { Statistics } from './ui/Statistics'
import { Icon } from './ui/shared'
export { changed, readProgress, saveProgress, flushProgress, download } from './storage/progress'

const file = location.protocol === 'file:'
const welcome = file ? 'index.html' : '/'
const tabs = ['/learn', '/library', '/statistics', '/practice/settings']
export function openCustom() {
  stopSound()
  page = 0
  remember(openCustom, '/practice/custom')
  display(<CustomLesson />)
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
function Shell() {
  const screen = useSyncExternalStore(subscribe, () => current)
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
      {screen.html != null ? (
        <main tabIndex={-1} key={screen.version} dangerouslySetInnerHTML={{ __html: screen.html }} />
      ) : (
        <main tabIndex={-1} key={screen.version}>
          {screen.component}
        </main>
      )}
    </>
  )
}

// Old exercise renderers initialise inputs and audio synchronously after view().
// Keep that contract while React owns the page boundary and the four main views.
function display(component, html) {
  current = { component, html, tab: page, version: current.version + 1 }
  flushSync(() => listeners.forEach((fn) => fn()))
  window.scrollTo(0, 0)
}
export const showMarkup = (html) => display(null, html)
export const showHome = () => display(<Learn picks={dailyPicks()} />)
export const showLibrary = () => display(<Library />)
export const showStatistics = () => display(<Statistics />)
export const showLesson = (id) => display(<Lesson id={id} />)

let dispatching = false
export function visit(url) {
  const loc = router.state.location
  if (loc.pathname + loc.search === url) return
  // Screen functions already render their destination. Only external navigation
  // (links, direct visits, history traversal) needs the router to dispatch it.
  router.navigate(url, { replace: dispatching, state: { rendered: true } })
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

export const showPractice = (q, result) => display(<Practice q={q} result={result} />)
export const showResults = (message) => display(<Results message={message} />)

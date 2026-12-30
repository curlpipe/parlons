import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'

function Tutorial({ title, copy, progress, action, first, final, move, close }) {
  return (
    <>
      <div className="spot" />
      <svg className="pointer" aria-hidden="true">
        <defs>
          <marker
            id="tip"
            viewBox="0 0 12 12"
            refX="10"
            refY="6"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M1 1L10 6L1 11" fill="none" stroke="currentColor" strokeWidth="2" />
          </marker>
        </defs>
        <path className="curl" markerEnd="url(#tip)" />
      </svg>
      <section role="dialog" aria-labelledby="tourTitle" aria-describedby="tourText">
        <small>{progress}</small>
        <h2 id="tourTitle">{title}</h2>
        <p id="tourText">{copy}</p>
        <div className="tourControls">
          <button className="link skip" hidden={final} onClick={() => close()}>
            Skip tutorial
          </button>
          <button className="outline prev" hidden={first} onClick={() => move(-1)}>
            Back
          </button>
          <button className="btn advance" onClick={() => move(1)}>
            {action || (final ? 'Finish' : 'Next')}
          </button>
        </div>
      </section>
    </>
  )
}
export function mountTutorial(container, move, close) {
  const root = createRoot(container)
  const render = (step) => flushSync(() => root.render(<Tutorial {...step} move={move} close={close} />))
  render({})
  return { render, unmount: () => root.unmount() }
}

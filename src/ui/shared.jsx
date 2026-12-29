import { createElement } from 'react'

// Icons are local Lucide primitives. No remote font, CDN or network requests.
export function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name].map(([tag, props], key) => createElement(tag, { ...props, key }))}
    </svg>
  )
}
export function Meter({ ratio }) {
  return (
    <div className="meter">
      <i style={{ width: Math.round(ratio * 100) + '%' }} />
    </div>
  )
}
export function Row({ title, subtitle, name, tone, onClick, locked, done, current, ratio, ...props }) {
  const status = locked ? 'Locked' : done ? 'Complete' : current ? 'Up next' : ''
  return (
    <button
      {...props}
      className={'row' + (ratio != null ? ' journey' : '') + (current ? ' current' : '')}
      disabled={locked}
      onClick={onClick}
    >
      <span className={'badge c' + (tone % 6)}>
        <Icon name={locked ? 'Lock' : done ? 'CircleCheck' : name} size={24} />
      </span>
      <span className="grow">
        <b>{title}</b>
        <small>
          {subtitle}
          {status && ' · ' + status}
        </small>
        {!locked && ratio != null && <Meter ratio={ratio} />}
      </span>
      {!locked && <Icon name="ChevronRight" size={18} />}
    </button>
  )
}

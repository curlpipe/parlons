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
export function AccuracyBars({ right = 0, total = 0, subject, rate }) {
  const aggregate = rate !== undefined
  const level = aggregate ? confidenceLevel(rate) : confidenceScore(right, total).level
  const detail = aggregate
    ? rate == null
      ? 'Not enough recent answers'
      : Math.round(100 * rate) + '% average'
    : level !== 'unknown'
      ? right + ' of ' + total + ' correct (' + Math.round((100 * right) / total) + '%)'
      : 'Need ' + confidenceMinimum + ' recent answers (' + total + ' recorded)'
  const label =
    (subject ? subject + ' · ' : '') + 'Confidence · ' + confidenceLabels[level] + ' · ' + detail
  return (
    <span className="accuracyBars" data-confidence={level} role="img" title={label} aria-label={label}>
      <i />
      <i />
      <i />
    </span>
  )
}
export function Back({ onClick }) {
  return (
    <button className="link" onClick={onClick}>
      <Icon name="ArrowLeft" size={17} />
      Back
    </button>
  )
}
export function Sound({ text }) {
  return (
    <button className="sound" onClick={() => speak(text)}>
      <Icon name="Volume2" size={17} />
      <span className="sr">Listen</span>
    </button>
  )
}
export function Accents() {
  if (db.accents === false) return null
  return (
    <div className="accents">
      {[...accentLetters].map((letter) => (
        <button type="button" key={letter} onClick={() => accent(letter)}>
          {letter}
        </button>
      ))}
    </div>
  )
}
export function Cues({ items }) {
  const visible = items.filter(([, value]) => value)
  if (!visible.length) return null
  return (
    <dl className="formCue">
      {visible.map(([label, value], i) => (
        <div key={i}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Comparison({ answer, course, lang }) {
  return (
    <span className="spelling" lang={lang}>
      {comparisonLines(answer, course).map(({ label, parts, tag: Tag }) => (
        <span key={label}>
          <small>{label}</small>
          {parts.map(({ text, changed }, i) => (changed ? <Tag key={i}>{text}</Tag> : text))}
        </span>
      ))}
    </span>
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

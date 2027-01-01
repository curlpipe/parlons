import { Fragment } from 'react'
import { Marked } from 'marked'
import { Icon } from './shared'

export function AudioText({ text }) {
  return (
    <button
      className="link spokenExample"
      lang="fr"
      aria-label={'Listen to ' + text}
      onClick={() => speak(text)}
    >
      {text} <Icon name="Volume2" size={15} />
    </button>
  )
}

// The course uses [French] for a spoken phrase and "French" ("English")
// for a spoken gloss. A spaced parenthesis is a gloss, while ]( starts a link.
const spokenPhrase = /\[([^\[\]\n]+)\](?!\(|\[)|"([^"\n]+)"(?=\s*\(")/
const markdown = new Marked({
  gfm: true,
  extensions: [
    {
      name: 'spoken',
      level: 'inline',
      start(source) {
        return source.search(spokenPhrase)
      },
      tokenizer(source) {
        const match = spokenPhrase.exec(source)
        if (match?.index !== 0 || this.lexer.state.inLink) return
        const reference = match[1]?.replace(/\s+/g, ' ').toLowerCase()
        if (reference && Object.hasOwn(this.lexer.tokens.links, reference)) return
        return { type: 'spoken', raw: match[0], text: match[1] ?? match[2] }
      },
    },
  ],
})

function imageSource(href) {
  if (/^lesson-figures\/[a-z0-9-]+\.svg$/.test(href)) {
    return (location.protocol === 'file:' ? './' : '/') + href
  }
  if (/^https:\/\//i.test(href)) return href
}

function picture(token) {
  const src = imageSource(token.href)
  return src ? <img src={src} alt={token.text} loading="lazy" decoding="async" /> : token.text
}

function bilingualExample(french, english) {
  if (
    french?.type !== 'paragraph' ||
    french.tokens.length !== 1 ||
    french.tokens[0].type !== 'spoken' ||
    english?.type !== 'paragraph'
  ) {
    return null
  }
  return (
    <figure className="lessonExample">
      <div className="lessonExampleFrench">{blocks(french.tokens)}</div>
      <figcaption lang="en">{blocks(english.tokens)}</figcaption>
    </figure>
  )
}

function render(token) {
  const children = () => blocks(token.tokens ?? [])
  switch (token.type) {
    case 'space':
      return null
    case 'text':
      return token.tokens ? children() : token.text
    case 'escape':
    case 'html':
      return token.text
    case 'spoken':
      return <AudioText text={token.text} />
    case 'strong':
      return <strong>{children()}</strong>
    case 'em':
      return <em>{children()}</em>
    case 'del':
      return <del>{children()}</del>
    case 'codespan':
      return <code>{token.text}</code>
    case 'code':
      return (
        <pre>
          <code>{token.text}</code>
        </pre>
      )
    case 'br':
      return <br />
    case 'hr':
      return <hr />
    case 'link': {
      if (!/^(https?:\/\/|mailto:|#)/i.test(token.href)) return children()
      const youtube = token.raw.startsWith('<https://www.youtube.com/') && token.text === token.href
      return (
        <a href={token.href} target="_blank" rel="noopener noreferrer" title={token.title ?? undefined}>
          {youtube ? 'Watch on YouTube ↗' : children()}
        </a>
      )
    }
    case 'image':
      return picture(token)
    case 'heading': {
      const Heading = 'h' + Math.min(6, Math.max(3, token.depth))
      return <Heading>{children()}</Heading>
    }
    case 'paragraph': {
      const [image] = token.tokens
      if (token.tokens.length === 1 && image.type === 'image' && imageSource(image.href)) {
        const src = imageSource(image.href)
        return (
          <figure className="lessonFigure">
            {image.href.startsWith('lesson-figures/') ? (
              <a href={src} target="_blank" rel="noopener noreferrer" title="Open full-size diagram">
                {picture(image)}
              </a>
            ) : (
              picture(image)
            )}
            {image.title && <figcaption>{image.title}</figcaption>}
          </figure>
        )
      }
      return <p>{children()}</p>
    }
    case 'blockquote': {
      const paragraphs = token.tokens.filter((child) => child.type !== 'space')
      const [first, second, third, explanation] = paragraphs
      if (paragraphs.length === 2) {
        const example = bilingualExample(first, second)
        if (example) return example
      }
      if (first?.text === '**Model answer**' && explanation?.type === 'paragraph') {
        const example = bilingualExample(second, third)
        if (example)
          return (
            <details className="lessonCheck">
              <summary>Show model answer</summary>
              {example}
              <p>{blocks(explanation.tokens)}</p>
            </details>
          )
      }
      return <blockquote>{children()}</blockquote>
    }
    case 'list': {
      const List = token.ordered ? 'ol' : 'ul'
      return (
        <List start={token.ordered ? token.start : undefined}>
          {token.items.map((item, i) => (
            <li key={i}>{blocks(item.tokens)}</li>
          ))}
        </List>
      )
    }
    case 'table':
      return (
        <div className="lessonTable">
          <table>
            <thead>
              <tr>
                {token.header.map((cell, i) => (
                  <th key={i} scope="col" style={{ textAlign: cell.align }}>
                    {blocks(cell.tokens)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {token.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} style={{ textAlign: cell.align }}>
                      {blocks(cell.tokens)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    default:
      return token.raw
  }
}

function blocks(tokens) {
  return tokens.map((token, i) => <Fragment key={i}>{render(token)}</Fragment>)
}

export function LessonMarkdown({ text }) {
  return blocks(markdown.lexer(text))
}

import { Row } from './shared'

export function Library() {
  return (
    <>
      <h1>Library</h1>
      <p>Your collection and the French reference libraries.</p>
      <Row
        data-tour="words"
        title="Word library"
        subtitle={libraryKeys.length + ' entries'}
        name="LibraryBig"
        tone={1}
        onClick={() => library()}
      />
      <Row
        data-tour="sentences"
        title="Expressions & sentences"
        subtitle="Idioms, expressions and example sentences"
        name="Quote"
        tone={3}
        onClick={() => browseExpressions()}
      />
      <Row
        title="Conjugation"
        subtitle={getVerbCatalog().size + ' verbs · Explore forms and confidence'}
        name="PenLine"
        tone={4}
        onClick={() => conjugate(-1)}
      />
      <Row
        title="Custom lesson"
        subtitle="Choose what to practise and build a session"
        name="Target"
        tone={0}
        onClick={() => Parlons.openCustom()}
      />
    </>
  )
}

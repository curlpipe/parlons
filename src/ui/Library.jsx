import { Row } from './shared'

export function Library() {
  return (
    <>
      <h1>Library</h1>
      <p>Your collection and the French reference libraries.</p>
      <Row title="Global deck" subtitle={globalSummary()} name="Layers" tone={0} onClick={startGlobal} />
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
        subtitle={Object.keys(verbs).length + ' verbs · Filter by family or tense'}
        name="PenLine"
        tone={4}
        onClick={() => conjugate(-1)}
      />
    </>
  )
}

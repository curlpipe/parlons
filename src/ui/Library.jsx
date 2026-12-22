import { Developer } from './Developer'
import { Row, SessionSize } from './shared'

export function Library() {
  return (
    <>
      <h1>Library</h1>
      <p>Your collection and the French reference libraries.</p>
      <Row
        title="Global deck"
        subtitle={globalKeys().length + ' cards · ' + due().length + ' reviews ready'}
        name="Layers"
        tone={0}
        onClick={() => openDeck(-1)}
      />
      <Row
        title="Word library"
        subtitle={libraryKeys.length + ' entries · Search words'}
        name="LibraryBig"
        tone={1}
        onClick={() => library()}
      />
      <Row
        title="Expressions & sentences"
        subtitle="Idioms, phrases, connectors and lesson examples"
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
      <details>
        <summary>French civic practice · 40 questions</summary>
        <p>
          Practise the five civic themes in French, with explanations in English. These original
          questions are for study. They do not award course credit or predict an official exam result.
        </p>
        <button className="btn" onClick={civicPractice}>
          Start civic practice
        </button>
        <p>
          <a
            href="https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html"
            target="_blank"
            rel="noopener"
          >
            Official naturalisation topics ↗
          </a>
        </p>
      </details>
      <details>
        <summary>Practice settings & help</summary>
        <SessionSize />
        <button className="link" onClick={() => tutorial()}>
          Show tutorial
        </button>
        <a className="aboutLink" href={location.protocol === 'file:' ? 'index.html' : '/'}>
          About Parlons · Learn for free ↗
        </a>
      </details>
      <Developer />
    </>
  )
}

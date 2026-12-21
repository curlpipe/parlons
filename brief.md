# French Practice App

A javascript front-end only application that uses localstorage/indexeddb to store user statistics

## Levels

Follows CEFR levels:

A1, A2, B1, B2, C1, C2

Each level has module sthat build on each other

Each game has modes "say it", "hear it", "write it", "read it"

With:
- bespoke games
- say it, hear it, write it, read it
- vocabulary decks (themed)
- introduction and explanation of grammar

What could be included within the levels:

A1 — Breakthrough (Beginner)Vocabulary Themes: Greetings and politeness, personal identity (name, age, nationality, job), numbers (0–100+, dates, telling time), family, food and café orders, home/rooms, clothes, weather, basic transport and directions.Grammar Points: Noun gender and pluralization; definite (le, la, l', les), indefinite (un, une, des), and basic partitive (du, de la, des) articles; subject pronouns (je, tu, il/elle/on, nous, vous, ils/elles) and tu vs. vous; c'est vs. il/elle est; basic negation (ne... pas); interrogatives (est-ce que, question words, intonation); stressed pronouns (moi, toi...); possessive and demonstrative determiners; prepositions of place (à, en, au, aux, chez, dans, sur, sous).Conjugation & Moods: Present indicative (présent) of regular -er, -ir, -re verbs and high-frequency irregulars (être, avoir, aller, faire, venir, pouvoir, vouloir, savoir, prendre); futur proche (aller + infinitive) for immediate plans; basic impératif in fixed phrases.   Phonetics & Pragmatics: French alphabet, accents (é, è, ê, ç, à), liaison basics, silent final consonants, avoir idioms (avoir faim/soif/chaud/froid).   A2 — Waystage (Elementary)Vocabulary Themes: Daily routines and habits, shopping/prices/sizes, health and body parts, travel/bookings/accidents, housing/leases, media/leisure, work basics, past/future time markers (hier, demain, depuis, il y a).Grammar Points: Direct (le, la, les) and indirect (lui, leur) object pronouns; y and en in common slots; comparative and superlative adjectives/adverbs; quelque chose / rien / personne / jamais (core indefinites); depuis / pendant / il y a contrasts; simple connectors (mais, ou, et, donc, or, ni, car, parce que, alors); basic qui / que / où.   Conjugation & Moods: Passé composé (with avoir and être movement/reflexive verbs, plus past participle agreement rules); imparfait for descriptions, habits, and background states; passé composé vs. imparfait in simple stories; pronominal/reflexive verbs; futur simple (regular and major stems); conditionnel présent for polite requests (je voudrais, pourriez-vous).   Phonetics & Pragmatics: Elision, mandatory vs. forbidden liaisons, distinguishing tu/vous in service and workplace exchanges.B1 — Threshold (Intermediate)Vocabulary Themes: Education and careers, civic life and environment, science/tech in daily life, relationships and conflict, cultural reviews, consumer complaints, idioms around emotions and effort.Grammar Points: Pronoun order and double-pronoun placement (including with imperatives); relative pronouns (dont, lequel basics); reported speech (discours indirect) and tense shifts; cause, consequence, concession, and purpose clauses (à cause de, grâce à, pour que, bien que intro); si-clauses Type 1 & 2 (si + present/future, si + imparfait/conditional); gérondif (en + present participle) for simultaneous action.Conjugation & Moods: Plus-que-parfait for earlier past events; présent du subjonctif after core triggers (necessity, emotion, volition, doubt); conditionnel passé for regrets; futur antérieur in time clauses; voix passive (basic être + past participle and on alternatives).   Phonetics & Pragmatics: Intonation for hedging, structuring short monologues/exposés, paragraph-level transitions.B2 — Vantage (Upper Intermediate)Vocabulary Themes: Politics, economics, law/rights, media bias, urbanization, ethics, abstract nouns, register triplets (casual/neutral/formal synonyms—e.g., bagnole / voiture / véhicule, bouffer / manger / consommer).Grammar Points: Nuanced relative clauses (ce dont, ce qui, ce que, lequel/auquel/duquel); advanced connectors and logical articulation (certes... mais, en revanche, d'autant plus que, à moins que); full discours indirect control (including questions and commands); participe présent and adjectival participles; emphatic structures (c'est... qui/que, dislocation); subtle si-clauses (Type 3 counterfactuals).Conjugation & Moods: Mastery of subjonctif présent and passé (including tricky irregulars and ne explétif recognition); conditionnel présent/passé for journalism and unverified claims; passé simple (active recognition in narrative fiction); advanced passive and causative faire + infinitive.Phonetics & Pragmatics: Register matching across emails, formal letters, and debates; defending a thesis and rebutting counterarguments.C1 — Effective Operational Proficiency (Advanced)Vocabulary Themes: Specialized academic/professional lexicons, institutional/diplomatic phrasing, philosophical/sociological concepts, nuanced collocations, euphemisms, understatement (litote), regional Francophone awareness (France, Québec, Belgium, Switzerland).Grammar Points: Nominalization (turning clauses into noun phrases for dense prose); inversion styles (subject-verb, interrogative, stylistic); fine-grained modal/aspectual periphrases (venir de, être en train de, se voir + infinitive, laisser entendre); complex concessive and hypothetical chains; ellipsis and anaphora.   Conjugation & Moods: Active control of subjonctif across subtle epistemic shifts; passé simple and imparfait du subjonctif (primarily receptive/literary, occasional stylistic production); plus-que-parfait du subjonctif in formal/literary conditionals; futur dans le passé chains.Phonetics & Pragmatics: Synthesizing multi-document dossiers, calibrating irony/politeness, sustaining implicit stance without over-signposting.   C2 — Mastery (Near-Native)Vocabulary Themes: Rare/archaic/literary lexicon, domain-specific jargon across fields, cultural allusions, wordplay, puns, sociolects, hyper-specific pragmatic markers.Grammar Points: Total syntactic elasticity—exploiting grammatical "violations" or deviations deliberately for humor, characterization, or rhetoric; subtle shifts in presupposition, focus, and illocutionary force; near-effortless code-switching across registers.Conjugation & Moods: Complete command of literary tenses/moods (passé simple, passé antérieur, imparfait/plus-que-parfait du subjonctif) where stylistically appropriate, plus knowing when not to use them so prose doesn't sound pastiche.Phonetics & Pragmatics: Catching subtext, double entendres, regional cadence, and editorial voice; producing publication-grade critique, translation, or negotiation.

However, we can start by keeping it up to A2 level for now, and work on adding B and C level features later

You should aim to break the above into modules that build on each other and start small, and turn up the complexity and difficulty as the user progresses.

It's like Duolingo, use icons, add a bit of fun in there, but nothing too complicated, language should be the focus.

The theme should be a dark theme.

## Global features

- spaced repetition for vocabulary of all words covered (in say it, hear it, write it, read it modes - handle each mode as it's own card in the spaced repetition thing)
- daily practice - automatically choosing modules to complete / practice, does spaced repetition
- conjugation practice (with all learned tenses from your module progress)
- word of the day (with option to add it to your global deck)
- idiom of the day (with option to practice it in writing)

## Games

It should follow a duolingo style interface, with answer boxes, listening practice via TTS, speaking practice (and let the user listen back to what was said)

- Conjugation game
- Vocabulary flashcards
- Masculine or femenine challenge
- Alphabet & number practice
- Think games like where you get a verb, have to translate it into the passé composé, decide whether to use etre or avoir / participle agreement practice & guess the past participle too
- etc etc, tailor games to the level and module

## Data Sources

Use publically free or APIs with generous quotas, alternatively, try to webscrape and make it believable by using a user agent and beautiful soup 4, or even selenium, failing that.

The application data collection should be written in python to collect enough data to support the application and everything it needs, think TTS, conjugation apis, dictionary apis, that kind of thing

The data should keep record of which words are masculine vs femenine, and other info so that they can be used in the games

It should keep a good record in nice JSON format of all the data it has collected, it should build a good bank of data so that lessons aren't boring or repetitive

it will probably be better to generate tts data from python and feed it into the web app



## Statistics

Shows lots of statistics like average time to answer a question, number of correct vs incorrect, weakest areas, strongest areas, strongest vocabulary, weakest vocabulary, that kind of thing

think graphs, charts, that kind of thing


## Demystifying cards

You'll have a global deck, with all the cards you've seen in the individual themed vocabulary packs, and you'll use this global pack to practice, and getting good at a word in the global deck will apply to the smaller deck, they're the same card, it's just global combines them along with the word of the day

hear it cards: french sound, and you must answer in english (although for numbers, answer in digits)

read it cards: french and you must answer in english

say it cards: the french word and you must pronounce it, with the answer being the actual TTS pronounciation

write it cards: english and you must answer in french

## NEW UPDATE:

- Hear it should actually have you answer in french
- The spaced repetition algorithm should not recommend so many cards for review, it should try to space them out
- make sure to include cultural references too in the grammar sections maybe - things like how french people pronounce emails, how french pepole read telephone numbers, festivals, cultural events, historical events - it should be a complete immersion into the francophonie
- include a level test to try and estimate the level of someone's french by testing their vocabulary and grammar and recommend a place for them to start
- allow user to answer with non-matching case
- always play french pronounciation on answering for read / write
- include gender when translating from english, e.g. friend (f) for amie or friend (m) for ami, so that the user doesn't get things wrong that they shouldn't
- Add in more fill-in-the-blanks and sentences to practice on, expand the database to really allow great practice sessions - try to add at least 15 sentences to each lesson to help build vocabulary, and grammar understanding - sentences should be tailored to practice the grammar points in that module
- Add in support for C1 and C2, see if you can get vocabulary up to around 15000, excluding verb conjugations and other mutated forms
- do you notice any gaps? add more modules across the course if you do, add in more on grammar, have the grammar bites more extensive, i have included an interesting grammar guide from a website below, identify any missed opportunities and build fun games as part of the modules you extend / create:

    A0: Pronouns
    Saying your name with Je m'appelle/Tu t'appelles/Vous vous appelez
    Using Tu and Vous to express three types of you in French (French Subject Pronouns)
    A0: Verbs Tenses & Conjugation
    Je becomes j' with verbs beginning with a vowel in French (Elision)
    A0: Idioms, Idiomatic Usage, and Structures
    J'habite à + [ville] = I live in + [city] in French
    Je viens de + [ville] = I'm from + [city] in French
    A0: Verbs Tenses & Conjugation
    Conjugate être - je/tu/vous forms - in the present tense in French (Le Présent)
    A0: Adjectives & Adverbs
    Most adjectives can be made feminine by adding -e in French
    Adjectives of nationalities vary depending on gender in French (French Adjectives)
    A0: Verbs Tenses & Conjugation
    Conjugate avoir - je/tu/vous forms - in the present tense in French (Le Présent)
    A0: Nouns & Articles
    Un/une = A or An (French Indefinite Articles)
    Job titles differ in French depending on whether you're a man or a woman (nouns)
    When not to use un/une while stating people's occupations or professions in French (Zero Article)
    A0: Idioms, Idiomatic Usage, and Structures
    Avoir [nombre] ans = To be [number] years old (French Expressions with avoir)
    A0: Numbers, Time & Date
    Expressing dates in French
    A0: Questions & Interrogatives
    Qu'est-ce que c'est... and Qu'est-ce que c'est que ça/cela ? = What is... / What's that? in French
    A0: Idioms, Idiomatic Usage, and Structures
    Describing things in French with c'est = it is
    Il y a = There is/There are in French
    A0: Nouns & Articles
    Le/la/l' = The (French Definite Articles)
    Plurals of the and a = les and des (articles) in French
    A0: Adjectives & Adverbs
    Adjectives usually go AFTER nouns in French (Position of Adjectives)
    A0: Nouns & Articles
    Most French nouns take an -s in the plural unless they already end in -s, -x, -z
    A0: Adjectives & Adverbs
    Most adjectives can be made plural by adding -s in French
    Position of French Adjectives - Short and common adjectives that go BEFORE nouns
    A0: Verbs Tenses & Conjugation
    Conjugate aller - je/tu/vous forms - in the present tense in French (Le Présent)
    A0: Idioms, Idiomatic Usage, and Structures
    Avoir chaud/froid = To be hot/cold (French Expressions with avoir)
    Je voudrais vs je veux to say that you want something in French
    Avoir faim/soif = To be hungry/thirsty (French Expressions with avoir)
    A0: Verbs Tenses & Conjugation
    Conjugate faire - je/tu/vous forms - in the present tense in French (Le Présent)
    A1: Pronouns
    Il/elle/ils/elles = it/he/she/they (French Subject Pronouns)
    On can mean either we/one/people (French Subject Pronouns)
    A1: Verbs Tenses & Conjugation
    Conjugate avoir in the present tense in French (Le Présent)
    A1: Pronouns
    Using nous/vous/ils/elles to replace compound subjects (French Subject Pronouns)
    Nous vs on to say "we" in French (French Subject Pronouns)
    A1: Nouns & Articles
    Du/de la/de l'/des = Some/any (French Partitive Articles)
    A1: Adjectives & Adverbs
    Adjectives ending with mute -e don't change in the feminine in French
    A1: Negative Words & Constructions
    Ne ... pas = Not - with simple tenses (French Negations)
    Un/une become de/d' in negative sentences in French (French Indefinite Articles)
    A1: Adjectives & Adverbs
    Colour descriptions change according to gender and number (French Colour Adjectives)
    A1: Negative Words & Constructions
    Du/de la/de l'/des all become de/d' in negative sentences (French Partitive Articles)
    A1: Verbs Tenses & Conjugation
    Conjugate être in the present tense in French (Le Présent)
    A1: Questions & Interrogatives
    C'est quoi, Qu'est-ce que c'est ? = What's that? (French Questions)
    A1: Pronouns
    "C'est" vs "Il/Elle est" to say it is/she is/he is in French
    A1: Adjectives & Adverbs
    Standalone adjectives after c'est are always masculine
    A1: Pronouns
    C'est, ce sont = this is, these are (French Demonstrative Pronouns)
    A1: Adjectives & Adverbs
    Expressing possession in French with "de"
    Mon, ma, mes; ton, ta, tes; son, sa, ses = my; your; his / her in French (French possessive adjectives)
    A1: Prepositions & Conjunctions
    Dans/sur/sous/devant/derrière/entre = in/on top of/under/in front of/behind/between (French Prepositions of Location)
    A1: Adjectives & Adverbs
    Notre / nos / votre / vos / leur / leurs = our / your / their (French Possessive Adjectives)
    Forming the feminine of nouns and adjectives ending in "-ien/-ion/-on" in French
    A1: Prepositions & Conjunctions
    En vs Dans with locations (French Prepositions of Location)
    A1: Numbers, Time & Date
    Telling time in French - general 12-hour clock rules
    A1: Idioms, Idiomatic Usage, and Structures
    Expressing timeliness in French - late/early/on time - general
    A1: Verbs Tenses & Conjugation
    Conjugate aller in the present tense in French (Le Présent)
    A1: Nouns & Articles
    Definite articles contract with à and de in French (French Contracted Articles)
    A1: Prepositions & Conjunctions
    À côté de, en face de, à l'extérieur de, à l'intérieur de, près de, loin de, au coin de (French Prepositions)
    Pour + [infinitive] = In order to + [do] in French
    A1: Idioms, Idiomatic Usage, and Structures
    Expressing how you are with aller (Greetings in French)
    A1: Nouns & Articles
    Continents/countries/counties/regions/states are masculine, feminine or plural in French (Gender)
    Using le, la, l', les with continents, countries & regions names (definite articles)
    A1: Pronouns
    Ça = that/this/it (French Demonstrative Pronouns)
    A1: Prepositions & Conjunctions
    En/au/aux = In/to with countries and continents (French Prepositions)
    En/Dans = in/to + regions/states/counties (French Prepositions)
    A1: Verbs Tenses & Conjugation
    Conjugate venir/tenir and derivatives in the present tense in French (Le Présent)
    A1: Prepositions & Conjunctions
    À = To/in and De = From/of with cities in French (French Prepositions of Location)
    Venir de/d'/du/des = To come/be from with countries/states/regions and continents (French Prepositions)
    À/en + [means of transportation] (French Prepositions)
    A1: Idioms, Idiomatic Usage, and Structures
    Talking about the weather in French - il fait + [adjectif]
    A1: Prepositions & Conjunctions
    Differences between French and English usages - Using "dans" with streets and means of transportation (French Prepositions of Location)
    A1: Idioms, Idiomatic Usage, and Structures
    Talking about the weather in French - il y a + [nom]
    A1: Nouns & Articles
    En/l'/au with seasons (French Articles and Prepositions)
    A1: Verbs Tenses & Conjugation
    Conjugate regular -er verbs in the present tense in French (Le Présent)
    A1: Questions & Interrogatives
    Asking yes/no questions in French with intonation, est-ce que, n'est-ce pas (French Questions)
    A1: Negative Words & Constructions
    Using "si" instead of "oui" to disagree with a negative question or statement in French
    A1: Nouns & Articles
    Using le, la, l', les before nouns when generalising (definite articles)
    Identifying the gender of nouns by some specific word endings in French
    A1: Verbs Tenses & Conjugation
    Expressing current actions, habits and situations (English Present Tense) with the present tense (Le Présent) in French
    Conjugate faire in the present tense in French (Le Présent)
    A1: Idioms, Idiomatic Usage, and Structures
    Faire de/jouer à : talking about sports, hobbies and leisure activities in French
    Jouer de = to play an instrument in French
    A1: Nouns & Articles
    Using "le" with days of the week + the weekend (French Definite Articles)
    A1: Verbs Tenses & Conjugation
    Conjugate vouloir in the present tense in French (Le Présent)
    A1: Adjectives & Adverbs
    Adjectives ending in -eux become -euse in the feminine in French
    A1: Negative Words & Constructions
    Ne ... jamais = Never (French Negations)
    A1: Verbs Tenses & Conjugation
    Conjugate pouvoir in the present tense in French (Le Présent)
    A1: Numbers, Time & Date
    Expressing numbers 70 to 999 in French
    A1: Adjectives & Adverbs
    Adjectives ending in -s or -x change in the plural forms only when feminine in French
    A1: Verbs Tenses & Conjugation
    Conjugate devoir in the present tense in French (Le Présent)
    A1: Numbers, Time & Date
    Expressing large numbers -thousands/millions/billions - in French
    A1: Questions & Interrogatives
    Asking questions in French with "qui/que/quoi/quand/où/comment/pourquoi/combien" (French Question Words)
    A1: Idioms, Idiomatic Usage, and Structures
    Ça m'est égal = I don't mind/care (French Idiomatic Expressions)
    A1: Verbs Tenses & Conjugation
    Conjugate regular -ir verbs in the present tense in French (Le Présent)
    A1: Numbers, Time & Date
    Writing decimal numbers in French
    A1: Nouns & Articles
    Using le, la, les with weights and measures (definite articles)
    A1: Idioms, Idiomatic Usage, and Structures
    Avoir besoin de = To need (French Expressions with avoir)
    A1: Nouns & Articles
    Forming the plural of French nouns ending in -au or -eau
    A1: Idioms, Idiomatic Usage, and Structures
    Avoir envie de = To feel like, want to (French Expressions with avoir)
    A1: Adjectives & Adverbs
    Beau, nouveau, vieux, fou, mou have two masculine forms and one feminine form (French Adjectives)
    Neuf vs nouveau to say new in French
    A1: Idioms, Idiomatic Usage, and Structures
    Faire les courses vs Faire les magasins to talk about shopping (French Expressions with faire)
    A1: Verbs Tenses & Conjugation
    Conjugate regular -dre verbs in the present tense in French (Le Présent)
    A1: Pronouns
    Moi/toi/lui/elle = Me/you/him/her - simple cases (French Stress Pronouns)
    A1: Idioms, Idiomatic Usage, and Structures
    Devoir vs Avoir besoin de to express "to need to" in French
    A1: Negative Words & Constructions
    Non plus = Neither/nor (French Negations)
    A1: Pronouns
    Nous/vous/eux/elles = Us/you/them - simple cases (French Stress Pronouns)
    A1: Idioms, Idiomatic Usage, and Structures
    Expressing possession in French with "être à"
    Être d'accord avec = to agree with (French Expressions with être)
    A1: Verbs Tenses & Conjugation
    Conjugate croire in the present tense in French (Le Présent)
    A1: Pronouns
    Penser que/Croire que = To think that/To believe that in French
    A1: Adjectives & Adverbs
    Forming regular adverbs with "-ment" in French (French Adverbs)
    A1: Verbs Tenses & Conjugation
    Conjugate semi-regular -cer verbs in the present tense in French (Le Présent)
    A1: Nouns & Articles
    Using le, la, les with body parts and clothing (definite articles)
    A1: Idioms, Idiomatic Usage, and Structures
    Avoir mal (à) = To be in pain, to hurt somewhere (French Expressions with avoir)
    A1: Verbs Tenses & Conjugation
    Conjugate semi-regular -ger verbs in the present tense in French (Le Présent)
    A1: Prepositions & Conjunctions
    À + [heure] = At + [time] in French
    A1: Verbs Tenses & Conjugation
    Conjugate reflexive verbs in the present tense in French (Le Présent)
    Conjugate reflexive verb se réveiller in the present tense in French (Le Présent)
    Conjugate reflexive verb se lever in the present tense in French (Le Présent)
    Conjugate reflexive verb se coucher in the present tense in French (Le Présent)
    A1: Numbers, Time & Date
    Telling time in French - 24-hour clock rules = AM vs PM
    A1: Verbs Tenses & Conjugation
    Conjugate reflexive verb s'habiller in the present tense in French (Le Présent)
    Conjugate reflexive verb se laver in the present tense in French (Le Présent)
    Conjugate reflexive verb s'amuser in the present tense in French (Le Présent)
    A1: Negative Words & Constructions
    Ne ... pas = Not - with reflexive verbs in simple tenses (French Negations)
    A1: Verbs Tenses & Conjugation
    Conjugate -é(-)er, -e(-)er verbs - except -eter and -eler - in the present tense in French (Le Présent)
    Conjugate partir/sortir and other irregular -TIR verbs in the present tense in French (Le Présent)
    A1: Idioms, Idiomatic Usage, and Structures
    Describing senses with "sentir" - The different meanings of the verb "sentir" in French
    A1: Nouns & Articles
    Using le, la, les with titles, languages and academic subjects (definite articles)
    A1: Verbs Tenses & Conjugation
    Conjugate -eter and -eler verbs in the present tense in French (Le Présent) - main rule (ll / tt)
    Conjugate prendre and derivatives in the present tense in French (Le Présent)
    A1: Numbers, Time & Date
    An vs année, matin vs matinée, jour vs journée, soir vs soirée to express a time unit or a duration in French
    A1: Nouns & Articles
    Forming the plural of French nouns ending in -al
    A1: Verbs Tenses & Conjugation
    Expressing ongoing actions (English Present Continuous) with the present tense (Le Présent) in French
    A1: Idioms, Idiomatic Usage, and Structures
    Expressing ongoing actions in the present in French with "être en train de"
    A1: Verbs Tenses & Conjugation
    Conjugate dire and derivatives in the present tense in French (Le Présent)
    A1: Pronouns
    Me/te/nous/vous = Me/you/us/you (French Direct and Indirect Object Pronouns)
    A1: Verbs Tenses & Conjugation
    Conjugate dormir and other -MIR verbs in the present tense in French (Le Présent)
    A1: Adjectives & Adverbs
    Forming the feminine of adjectives ending in "-el/-eil/-il/-ul/-et/some in -s" in French
    A1: Verbs Tenses & Conjugation
    Conjugate écrire/inscrire in the present tense in French (Le Présent)
    A1: Numbers, Time & Date
    Ordinal numbers - 1st/2nd/10th/etc - in French
    Ordinal vs Cardinal numbers - Differences between French and English usages
    A1: Verbs Tenses & Conjugation
    Expressing immediate and near-future actions with the present tense (Le Présent) in French
    A1: Adjectives & Adverbs
    Beau, nouveau, vieux have different plural forms for masculine and feminine (French Adjectives)
    A1: Verbs Tenses & Conjugation
    Conjugate verbs in the near future in French using aller + infinitive (Le Futur Proche)
    A1: Prepositions & Conjunctions
    Chez = at someone's place (French Prepositions)
    A1: Negative Words & Constructions
    Position of French Negations - with conjugated verb + infinitive
    A1: Verbs Tenses & Conjugation
    Conjugate lire in the present tense in French (Le Présent)
    Conjugate reflexive verbs in the near future in French using aller + infinitive (Le Futur Proche)
    Expressing the close past in French using "venir de" + [infinitive] (Le Passé Proche)
    Conjugate mettre and derivatives in the present tense in French (Le Présent)
    A1: Adjectives & Adverbs
    Adjectives ending in -er become -ère in the feminine in French
    A1: Nouns & Articles
    Forming the plural of French nouns ending in -eu
    A1: Prepositions & Conjunctions
    Compound nouns formed with prepositions à/de/en in French
    A1: Idioms, Idiomatic Usage, and Structures
    Avoir peur de = To be afraid/scared of (French Expressions with avoir)
    A1: Pronouns
    Tout le monde = Everybody/Everyone (French Indefinite Pronouns)
    A1: Prepositions & Conjunctions
    Compound nouns formed with [noun] + à + [infinitive] in French
    A1: Verbs Tenses & Conjugation
    Conjugate -eter and -eler verbs in the present tense in French (Le Présent) - with "è"
    A1: Idioms, Idiomatic Usage, and Structures
    Ça y est = That's it/It's done (French Idiomatic Expressions)
    Ça ne fait rien = It doesn't matter (French Idiomatic Expressions)
    A1: Verbs Tenses & Conjugation
    Conjugate reflexive verb s'asseoir in the present tense in French (Le Présent)
    A1: Adjectives & Adverbs
    Position of French Adjectives - More adjectives that go BEFORE nouns
    A1: Nouns & Articles
    Surnames don't pluralise in French
    A1: Verbs Tenses & Conjugation
    Conjugate boire in the present tense in French (Le Présent)
    A2: Pronouns
    Difference between subjects, objects and pronouns - Grammar Point
    A2: Verbs Tenses & Conjugation
    Which form of the conjugated verb to pick between nous/vous/ils/elles in cases with multiple subjects (French Subject Pronouns)
    A2: Pronouns
    Using French Stress Pronouns in compound subjects and objects (unlike English)
    A2: Prepositions & Conjunctions
    Monter dans, descendre de = To get on, off transportation in French (prepositions)
    A2: Idioms, Idiomatic Usage, and Structures
    Aimer = to love, like something/someone in French
    A2: Pronouns
    Using le/la/l'/les = it/him/her/them (French Direct Object Pronouns)
    A2: Adjectives & Adverbs
    Common mistakes with mon/ma/mes, ton/ta/tes and son/sa/ses (French Possessive Adjectives)
    A2: Verbs Tenses & Conjugation
    Conjugate semi-regular -oyer/-ayer/-uyer verbs in the present tense in French (Le Présent)
    Using the infinitive form of verbs to express the English "-ING"
    A2: Negative Words & Constructions
    Ne ... pas du tout = Not at all (French Negations)
    A2: Adjectives & Adverbs
    "Ma" becomes "mon" with feminine nouns starting with a vowel or mute h (French Possessive Adjectives)
    A2: Idioms, Idiomatic Usage, and Structures
    Expressing "to find" and opinions with the verb "trouver" in French
    A2: Adjectives & Adverbs
    Bien, mal, mieux, moins, peu (Irregular French Adverbs)
    A2: Idioms, Idiomatic Usage, and Structures
    "Sentir bon" vs "Se sentir bien" - The different meanings of the verb "sentir" in French
    Avoir raison/tort/de la chance = To be right/wrong/lucky (French Expressions with avoir)
    A2: Verbs Tenses & Conjugation
    Conjugate ouvrir/découvrir and derivatives in the present tense in French (Le Présent)
    A2: Pronouns
    Using lui/leur = him or her/them (French Indirect Object Pronouns)
    Position of French Object Pronouns - with simple tenses
    A2: Idioms, Idiomatic Usage, and Structures
    Expressing you like something/someone in French with the verb "plaire"
    A2: Verbs Tenses & Conjugation
    Conjugate offrir/souffrir in the present tense in French (Le Présent)
    A2: Pronouns
    Position of French Object Pronouns - with infinitives
    A2: Verbs Tenses & Conjugation
    Expressing necessity and obligation in French with "il faut"
    A2: Questions & Interrogatives
    Quel/quels/quelle/quelles ? = Which/what? (French Question Words)
    A2: Verbs Tenses & Conjugation
    Conjugate cueillir and derivatives in the present tense in French (Le Présent)
    A2: Adjectives & Adverbs
    Ce/cet/cette and ces = this/that and these/those (French Demonstrative Adjectives)
    A2: Idioms, Idiomatic Usage, and Structures
    Aller à = to suit someone (French Expressions with aller)
    A2: Negative Words & Constructions
    Ne ... plus = No more/no longer (French Negations)
    A2: Verbs Tenses & Conjugation
    Conjugate savoir in the present tense in French (Le Présent)
    A2: Pronouns
    Tout/tous/toute/toutes = Everything/all (of them)/whole/completely in French
    A2: Adjectives & Adverbs
    Forming adverbs from adjectives ending in a vowel in French (French Adverbs)
    A2: Idioms, Idiomatic Usage, and Structures
    Visiter vs Rendre visite à whether you visit a place or a person
    A2: Pronouns
    Quelqu'un/Quelqu'un d'autre = Someone/Someone else (French Indefinite Pronouns)
    A2: Verbs Tenses & Conjugation
    Conjugate connaître/paraître and derivatives in the present tense in French (Le Présent)
    A2: Negative Words & Constructions
    Ne ... personne = No one/nobody (French Negations)
    A2: Questions & Interrogatives
    Inverted questions in the present tense (Le Présent) in French - regular forms (except il/elle/on forms)
    Que + [inverted statement] ? = What ... ? (French Questions)
    A2: Idioms, Idiomatic Usage, and Structures
    Connaître vs savoir = to know something vs to know how to do in French
    A2: Negative Words & Constructions
    Ne ... rien = Nothing (French Negations)
    Position of French Object Pronouns - with negations
    A2: Verbs Tenses & Conjugation
    Conjugate voir and derivatives in the present tense in French (Le Présent)
    A2: Adjectives & Adverbs
    Position of French Adverbs - general rule
    A2: Idioms, Idiomatic Usage, and Structures
    Expressing "to walk" with se promener/promener/marcher/aller à pied in French
    Using manquer (à) to say you miss someone or something emotionally in French
    A2: Pronouns
    Using [French stress pronouns] + même(s) to express "myself/yourself/etc" in French
    A2: Negative Words & Constructions
    N'avoir plus de = To have none left (French Negations)
    A2: Adjectives & Adverbs
    Special cases when you use mon/ma/mes/etc with parts of the body (French Possessive Adjectives)
    A2: Idioms, Idiomatic Usage, and Structures
    Using manquer (de) to say you/something miss or lack in French
    A2: Negative Words & Constructions
    Using restrictive ne … que to express only with simple tenses (French Negations)
    A2: Verbs Tenses & Conjugation
    Conjugate suivre/vivre and derivatives in the present tense in French (Le Présent)
    A2: Adjectives & Adverbs
    Forming the feminine of adjectives ending in -f in French
    Plus ... que/Moins ... que/Aussi ... que = More ... than/Less ... than/As ... as (Comparisons with Adjectives in French)
    A2: Pronouns
    Moi/toi/lui/elle/soi/nous/vous/eux/elles - advanced usages (French Stress Pronouns)
    A2: Negative Words & Constructions
    Ne ... pas non plus = Not ... either (French Negations)
    A2: Idioms, Idiomatic Usage, and Structures
    Avoir honte de = to be ashamed of (French Expressions with avoir)
    A2: Questions & Interrogatives
    Inverted questions in the present tense (Le Présent) in French - il/elle/on forms
    A2: Idioms, Idiomatic Usage, and Structures
    Faire exprès (de) = To do something on purpose (French Expressions with faire)
    A2: Questions & Interrogatives
    Qui/Qui est-ce qui [conjugated verb] ? = Who ... ? (French Questions)
    Qui/Qui est-ce que ... ? = Whom ... ? (French Questions)
    A2: Verbs Tenses & Conjugation
    Conjugate rire/sourire in the present tense in French (Le Présent)
    A2: Adjectives & Adverbs
    Adjectives after personne, rien, tout le monde, quelqu'un are always masculine in French
    A2: Pronouns
    Y = There (French Adverbial Pronouns)
    En with quantities = Of them (French Adverbial Pronouns)
    A2: Numbers, Time & Date
    Using "une dizaine" and other approximate numbers in French
    A2: Pronouns
    Autre chose/quelque chose d'autre = Something else (French Indefinite Pronouns)
    A2: Verbs Tenses & Conjugation
    Conjugate servir and other -VIR verbs in the present tense in French (Le Présent)
    A2: Pronouns
    L'autre/Les autres = The other one(s) (French Indefinite Pronouns)
    Expressing quantities in French with quelques/plusieurs/de nombreux = A few/several/many
    A2: Verbs Tenses & Conjugation
    Conjugate recevoir and other -cevoir verbs in the present tense in French (Le Présent)
    A2: Negative Words & Constructions
    Ne ... aucun(e) = None (French Negations)
    A2: Adjectives & Adverbs
    Forming adverbs from adjectives ending in -ant and -ent in French (French Adverbs)
    A2: Questions & Interrogatives
    Inverted questions with reflexive verbs in the present tense (Le Présent) in French
    A2: Verbs Tenses & Conjugation
    Conjugate verbs in -aindre/-eindre/-oindre in the present tense in French (Le Présent)
    A2: Adjectives & Adverbs
    Plus ... que/Moins ... que/Aussi ... que = More ... than/Less ... than/As ... as (Comparisons with Adverbs in French)
    A2: Negative Words & Constructions
    Ne ... pas assez (de) = Not enough (of) (French Negations)
    A2: Verbs Tenses & Conjugation
    Conjugate conduire and other -uire verbs in the present tense in French (Le Présent)
    Plus que/Moins que/Autant que = More than/Less than/As much as (Comparisons with Verbs in French)
    A2: Negative Words & Constructions
    Ne ... ni ... ni = Neither ... nor (French Negations)
    A2: Adjectives & Adverbs
    D'autres vs des autres = others (French Indefinite Adjectives)
    A2: Verbs Tenses & Conjugation
    Conjugate regular verbs in the imperative mood in French (L'Impératif)
    A2: Pronouns
    Me becomes moi in affirmative commands in the imperative mood (L'Impératif) in French
    A2: Adjectives & Adverbs
    Forming the feminine of adjectives ending in -c in French
    A2: Verbs Tenses & Conjugation
    Conjugate courir in the present tense in French (Le Présent)
    A2: Negative Words & Constructions
    Forming simple negative commands with the imperative mood in French (L'Impératif)
    A2: Idioms, Idiomatic Usage, and Structures
    Faire mal à vs Faire du mal à = to hurt someone (French Expressions with faire)
    A2: Pronouns
    Using object pronouns le/la/les vs lui/leur in affirmative commands in the imperative mood (L'Impératif) in French
    Chacun/chacune/chaque = each one/each (French Indefinite Adjectives and Pronouns)
    A2: Verbs Tenses & Conjugation
    Conjugate regular -er verbs (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Prepositions & Conjunctions
    Using the present tense (Le Présent) - and not the compound past (Le Passé Composé) - in sentences with "depuis" (since/for) in French (French Prepositions of Time)
    A2: Idioms, Idiomatic Usage, and Structures
    Il y a + [durée] = [duration] + ago (French Expressions of Time)
    A2: Verbs Tenses & Conjugation
    Conjugate regular -ir verbs (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Negative Words & Constructions
    Ne ... pas = Not - with compound tenses (French Negations)
    A2: Numbers, Time & Date
    Prochain/Dernier = Next/Last + [durations] in French
    A2: Verbs Tenses & Conjugation
    Using the French compound past (Le Passé Composé) to express sentences in the English simple past
    Conjugate regular -dre verbs (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Pronouns
    Position of French Object Pronouns - with compound tenses
    A2: Verbs Tenses & Conjugation
    Conjugate dire (+avoir) in the compound past in French (Le Passé Composé)
    A2: Idioms, Idiomatic Usage, and Structures
    Faire peur (à) = To scare someone (French Expressions with faire)
    A2: Verbs Tenses & Conjugation
    Conjugate faire (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Idioms, Idiomatic Usage, and Structures
    Faire la queue = To queue/To be in line/To stand in line (French Expressions with faire)
    A2: Prepositions & Conjunctions
    After/before versus in front of/behind (French Prepositions of Time and Place)
    A2: Verbs Tenses & Conjugation
    Conjugate avoir (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Adjectives & Adverbs
    Position of French Adverbs - with compound tenses
    A2: Prepositions & Conjunctions
    Expressing for + [duration] in French with either pendant/durant/depuis/pour (French Prepositions of Time)
    A2: Verbs Tenses & Conjugation
    Conjugate être (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Adjectives & Adverbs
    Forming the feminine of adjectives ending in -oux + "faux" in French
    A2: Verbs Tenses & Conjugation
    Conjugate coming and going verbs (+ être) in the compound past in French (Le Passé Composé)
    Agreeing past participle with subject's gender and number with (+ être) verbs in the compound past in French (Le Passé Composé)
    A2: Numbers, Time & Date
    Expressing intervals of dates and times in French = from ... to ...
    A2: Idioms, Idiomatic Usage, and Structures
    Expressing timeliness in French - late/early - precise
    A2: Verbs Tenses & Conjugation
    Conjugate mourir, naître, décéder, devenir, rester (+ être) in the compound past in French (Le Passé Composé)
    A2: Pronouns
    Le/la même and Les mêmes = The same (French Indefinite Pronouns)
    A2: Nouns & Articles
    Some plural English nouns are singular in French and vice versa
    A2: Verbs Tenses & Conjugation
    Conjugate reflexive verbs (+être) in the compound past in French (Le Passé Composé)
    A2: Idioms, Idiomatic Usage, and Structures
    Se souvenir de/Se rappeler (de) = To remember something in French
    A2: Negative Words & Constructions
    Ne ... pas grand-chose = Not ... much (French Negations)
    A2: Verbs Tenses & Conjugation
    Conjugate prendre and derivatives (+avoir) in the compound past in French (Le Passé Composé)
    A2: Pronouns
    Le mien/le tien/le sien/etc = Mine/yours/his/hers/its (French Possessive Pronouns)
    A2: Verbs Tenses & Conjugation
    Conjugate voir/devoir/pouvoir/boire/croire/savoir/lire/plaire/taire (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Adjectives & Adverbs
    De plus en plus / De moins en moins + [adverbe/adjectif/verbe] = more and more / less and less + [adverb/adjective/verb] (Comparisons in French)
    Frais, long, favori, rigolo have irregular feminine forms (French adjectives)
    A2: Verbs Tenses & Conjugation
    Conjugate mettre and derivatives (+avoir) in the compound past in French (Le Passé Composé)
    A2: Prepositions & Conjunctions
    En vs Dans with time (French Prepositions of Time)
    A2: Pronouns
    Le nôtre/le vôtre/le leur/etc = Ours/yours/theirs (French Possessive Pronouns)
    A2: Verbs Tenses & Conjugation
    Conjugate ouvrir/découvrir and derivatives (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Pronouns
    N'importe qui = Anyone (French Indefinite Pronouns)
    A2: Adjectives & Adverbs
    Using son/sa/ses to express possession with personne/tout le monde/chacun/il faut (French Possessive Adjectives)
    A2: Verbs Tenses & Conjugation
    Conjugate recevoir and other -cevoir verbs (+avoir) in the compound past in French (Le Passé Composé)
    A2: Adjectives & Adverbs
    Using notre/nos versus son/sa/ses with "on" depending on its meaning (French Possessive Adjectives)
    A2: Idioms, Idiomatic Usage, and Structures
    Faire partie de = To be part of (French Expressions with faire)
    A2: Verbs Tenses & Conjugation
    Conjugate -aindre, -eindre, -oindre verbs (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Nouns & Articles
    De plus en plus de / de moins en moins de + [nom] = more and more / less and less + [nouns] (Comparisons in French)
    A2: Questions & Interrogatives
    Inverted questions in the compound past (Le Passé Composé) in French - with subject pronouns
    A2: Verbs Tenses & Conjugation
    Conjugate regular verbs in the imperfect tense in French (L'Imparfait)
    Expressing continuing action with the imperfect tense in French (L'Imparfait)
    Using the compound tense (Le Passé Composé) on its own or with the imperfect tense (L'Imparfait)
    A2: Adjectives & Adverbs
    Quel/quelle/quels/quelles + [nom] = What a [noun] (French Exclamative Adjectives)
    A2: Verbs Tenses & Conjugation
    Conjugate être in the imperfect tense in French (L'Imparfait)
    A2: Idioms, Idiomatic Usage, and Structures
    Expressing ongoing actions in the past in French: être en train de
    A2: Verbs Tenses & Conjugation
    Expressing opinions and describing with the imperfect tense in French (L'Imparfait)
    Conjugate semi-regular -cer verbs in the imperfect tense in French (L'Imparfait)
    A2: Idioms, Idiomatic Usage, and Structures
    Faire confiance (à) = To trust (French Expressions with faire)
    Using "devoir" in the imperfect tense versus the compound past in French (L'Imparfait vs Le Passé Composé)
    A2: Nouns & Articles
    Forming the plural of French nouns ending in -ou
    A2: Verbs Tenses & Conjugation
    Conjugate semi-regular -ger verbs in the imperfect tense in French (L'Imparfait)
    Expressing past habits or repeated actions with the imperfect tense in French (L'Imparfait)
    A2: Idioms, Idiomatic Usage, and Structures
    Avoir l'habitude de = To be in the habit of, to tend to (French Expressions with avoir)
    A2: Verbs Tenses & Conjugation
    Conjugate reflexive verbs in the imperfect tense in French (L'Imparfait)
    A2: Questions & Interrogatives
    Inverted questions in the present tense (Le Présent) in French - with names/things/emphasis
    A2: Nouns & Articles
    Some French nouns have different meanings depending on whether they're masculine or feminine
    A2: Verbs Tenses & Conjugation
    Conjugate conduire and other -uire verbs in the compound past in French (Le Passé Composé)
    A2: Adjectives & Adverbs
    Le plus/Le moins = The most/the least (Superlative with Adverbs in French)
    A2: Idioms, Idiomatic Usage, and Structures
    Demi/moitié/etc = Half in French
    A2: Verbs Tenses & Conjugation
    Conjugate tenir and derivatives (+avoir) in the French compound past (Le Passé Composé)
    A2: Pronouns
    N'importe quoi = Nonsense, anything (French Indefinite Pronouns)
    A2: Numbers, Time & Date
    Doing arithmetic in French - addition, subtraction, multiplication, division
    A2: Verbs Tenses & Conjugation
    Conjugate suivre (+avoir) in the compound past in French (Le Passé Composé)
    A2: Idioms, Idiomatic Usage, and Structures
    S'en aller = To leave in French
    A2: Questions & Interrogatives
    Inverted questions in the present tense (Le Présent) in French - special cases "puis-je/ai-je/suis-je"
    A2: Verbs Tenses & Conjugation
    Conjugate écrire and derivatives (+avoir) in the compound past in French (Le Passé Composé)
    A2: Adjectives & Adverbs
    Le plus/Le moins = The most/the least (Superlative with Verbs in French)
    A2: Verbs Tenses & Conjugation
    Conjugate offrir and souffrir (+ avoir) in the compound past in French (Le Passé Composé)
    A2: Questions & Interrogatives
    Qu'est-ce qui + [conjugated verb] = What [does]... (French Questions)
    A2: Verbs Tenses & Conjugation
    Conjugate vivre (+avoir) in the compound past in French (Le Passé Composé)
    A2: Negative Words & Constructions
    Ne ... pas encore = Not yet (French Negations)
    A2: Verbs Tenses & Conjugation
    Conjugate vouloir (+avoir) in the compound past in French (Le Passé Composé)
    B1: Adjectives & Adverbs
    Chaque/Tous les + [durée] = Each/every + [duration] (French Indefinite Adjectives)
    B1: Nouns & Articles
    "Des" becomes " de/d' " in front of adjectives preceding nouns (French Articles)
    B1: Idioms, Idiomatic Usage, and Structures
    Passer/se passer/se passer de - the different meanings of the verb "passer" in French
    B1: Pronouns
    Qui = Who/which/that (French Relative Pronouns)
    B1: Negative Words & Constructions
    Ne ... nulle part = Nowhere (French Negations)
    B1: Pronouns
    Que = Whom/which/that (French Relative Pronouns)
    B1: Adjectives & Adverbs
    Même can mean "same", "itself", "very", "exact" and "precise" as an adjective, and "even" as an adverb in French
    B1: Verbs Tenses & Conjugation
    Conjugate paraître/connaître and derivatives (+ avoir) - except apparaître and naître - in the compound past in French (Le Passé Composé)
    B1: Pronouns
    En can replace de + [phrase] (French Adverbial Pronouns)
    B1: Adjectives & Adverbs
    Dernier = final/previous (French Adjectives that change meaning according to position)
    B1: Verbs Tenses & Conjugation
    Conjugate courir and derivatives (+avoir) in the compound past in French (Le Passé Composé)
    B1: Pronouns
    Using neuter pronouns le or l' to refer to previously mentioned ideas (French Direct Object Pronouns)
    B1: Idioms, Idiomatic Usage, and Structures
    Differences between French and English usages - Passer un exam vs To pass an exam
    Avoir un exam = To pass an exam (French Expressions with avoir)
    Passer can be used with avoir or être in compound tenses depending on its meaning in French (Le Passé Composé)
    B1: Negative Words & Constructions
    Ne ... pas = Not - with reflexive verbs in compound tenses (French Negations)
    B1: Idioms, Idiomatic Usage, and Structures
    Expressing "to leave" with partir/laisser/quitter/sortir in French
    B1: Pronouns
    Y can replace à + [thing/object/location] (French Adverbial Pronouns)
    B1: Negative Words & Constructions
    Position of French object and adverbial pronouns in negative commands in the imperative mood (L'Impératif) in French
    B1: Adjectives & Adverbs
    Forming the feminine of adjectives ending in -u in French
    Ancien = former/old (French Adjectives that change meaning according to position)
    B1: Verbs Tenses & Conjugation
    Conjugate reflexive verbs in the imperative mood in French (L'Impératif) - affirmative commands
    Conjugate battre and derivatives (+avoir) in the compound past in French (Le Passé Composé)
    B1: Pronouns
    Celui/celle/ceux/celles = the one(s) (French Demonstrative Pronouns)
    B1: Prepositions & Conjunctions
    Which prepositions to use with celebration days - like Christmas - in French
    B1: Negative Words & Constructions
    Conjugate reflexive verbs in the imperative mood in French (L'Impératif) - negative commands
    Personne ne ..., rien ne ... = No one, nothing (negation) in French
    B1: Idioms, Idiomatic Usage, and Structures
    Using the compound past (Le Passé Composé) vs the present (Le Présent) in negative sentences with "depuis" (since/for) in French
    B1: Adjectives & Adverbs
    Certain = specific / sure in French (adjectives that change meaning according to position)
    B1: Pronouns
    Certain(e)s d'entre eux/elles = Some of them (French Indefinite Pronouns)
    B1: Questions & Interrogatives
    Inverted questions in the compound past (Le Passé Composé) in French - with nouns
    B1: Pronouns
    Using French adverbial pronoun "y" in affirmative commands in the imperative mood (L'Impératif) in French
    B1: Negative Words & Constructions
    Using restrictive ne … que to express only with compound tenses (French Negations)
    B1: Pronouns
    Using French adverbial pronoun "en" in affirmative commands in the imperative mood (L'Impératif) in French
    B1: Questions & Interrogatives
    Inverted questions with reflexive verbs in the compound past (Le Passé Composé) in French
    B1: Prepositions & Conjunctions
    Expressing distance in French with "à ... de ..." = (at) ... km from ... (French Prepositions)
    B1: Verbs Tenses & Conjugation
    Conjugate regular -er and -ir verbs in the future tense in French (Le Futur Simple)
    B1: Adjectives & Adverbs
    Better and better, worse and worse = de mieux en mieux, de pire en pire (Comparisons in French)
    B1: Verbs Tenses & Conjugation
    Conjugate être in the future tense in French (Le Futur Simple)
    B1: Prepositions & Conjunctions
    Quelque chose de + [adjectif] = Something [adjective] in French
    B1: Verbs Tenses & Conjugation
    Conjugate avoir in the future tense in French (Le Futur Simple)
    B1: Idioms, Idiomatic Usage, and Structures
    Avoir du mal à/avec = To have trouble, to struggle to/with (French Expressions with avoir)
    B1: Verbs Tenses & Conjugation
    Conjugate faire in the future tense in French (Le Futur Simple)
    B1: Adjectives & Adverbs
    Propre = own/clean (French Adjectives that change meaning according to position)
    B1: Verbs Tenses & Conjugation
    Conjugate aller in the future tense in French (Le Futur Simple)
    B1: Adjectives & Adverbs
    Plus... plus..., moins... moins... = the more...the more..., the less...the less... (comparisons with phrases)
    B1: Verbs Tenses & Conjugation
    Conjugate -dre and -re verbs in the future tense in French (Le Futur Simple)
    B1: Adjectives & Adverbs
    Le/la/les plus and Le/la/les moins = The most and the least (Superlative with Adjectives in French)
    B1: Pronouns
    L'un(e) ... l'autre/Les un(e)s ... les autres = One ... the other(s) (French Indefinite Pronouns)
    B1: Verbs Tenses & Conjugation
    Quand/pendant que + future tense (Le Futur Simple) - not the present tense = When/while I do something in the future (Sequence of Tenses in French)
    B1: Adjectives & Adverbs
    Vrai = real/true (French Adjectives that change meaning according to position)
    B1: Verbs Tenses & Conjugation
    Conjugate -éXer, -eXer, -eter, -eler verbs in the future tense in French (Le Futur Simple)
    B1: Adjectives & Adverbs
    Supérieur à/Inférieur à (Irregular Comparatives in French)
    B1: Verbs Tenses & Conjugation
    Conjugate semi-regular -oyer/-ayer/-uyer verbs in the future tense in French (Le Futur Simple)
    B1: Adjectives & Adverbs
    Forming the plural of adjectives ending in -al in French
    Forming the plural of French adjectives ending in -al (exceptions)
    B1: Verbs Tenses & Conjugation
    Conjugate venir/tenir and derivatives in the future tense in French (Le Futur Simple)
    B1: Pronouns
    Using neuter pronoun le to replace adjectives (French Direct Object Pronouns)
    B1: Adjectives & Adverbs
    Meilleur, mieux, pire / plus mauvais, plus mal = better, best, worse and worst in French (irregular comparatives and superlatives)
    B1: Verbs Tenses & Conjugation
    Conjugate vouloir in the future tense in French (Le Futur Simple)
    B1: Negative Words & Constructions
    Aucun/e … ne = None (French Negations)
    B1: Verbs Tenses & Conjugation
    Conjugate pouvoir in the future tense in French (Le Futur Simple)
    B1: Pronouns
    Où can mean where AND when (French Relative Pronouns)
    B1: Verbs Tenses & Conjugation
    Conjugate devoir in the future tense in French (Le Futur Simple)
    B1: Adjectives & Adverbs
    Cher= dear/expensive (French Adjectives that change meaning according to position)
    B1: Negative Words & Constructions
    Combining two or more negations (French Negations)
    B1: Verbs Tenses & Conjugation
    Conjugate voir/envoyer in the future tense in French (Le Futur Simple)
    B1: Pronouns
    Ce qui (vs ce que) = what/which (French Relative Pronouns)
    B1: Negative Words & Constructions
    Ni l'un(e) ni l'autre ne ... = Neither (one nor the other) (French Negations)
    B1: Verbs Tenses & Conjugation
    Conjugate recevoir and other -cevoir verbs in the future tense in French (Le Futur Simple)
    B1: Pronouns
    Ce que (vs ce qui) = what/which (French Relative Pronouns)
    B1: Adjectives & Adverbs
    Quelque/quelques vs Un peu de/peu de = A couple/a few vs a bit of/few (French Indefinite Adjectives)
    B1: Verbs Tenses & Conjugation
    Conjugate most French verbs in the conditional present (Le Conditionnel Présent)
    B1: Adjectives & Adverbs
    Compound colour names and colour names derived from things are invariable (French Colour Adjectives)
    B1: Verbs Tenses & Conjugation
    Conjugate être in the conditional present in French (Le Conditionnel Présent)
    B1: Adjectives & Adverbs
    Some French adverbs end in -ément
    B1: Verbs Tenses & Conjugation
    Conjugate avoir in the conditional present in French (Le Conditionnel Présent)
    Conjugate pouvoir in the conditional present in French = could (Le Conditionnel Présent)
    B1: Idioms, Idiomatic Usage, and Structures
    Using "faillir + [infinitive]" to say you almost did something in French
    B1: Verbs Tenses & Conjugation
    Conjugate devoir in the conditional present in French = should (Le Conditionnel Présent)
    B1: Prepositions & Conjunctions
    Which prepositions to use with name days - like Saint Valentine's Day - in French
    B1: Verbs Tenses & Conjugation
    Conjugate faire in the conditional present in French (Le Conditionnel Présent)
    B1: Idioms, Idiomatic Usage, and Structures
    By + [point in time] = d'ici [moment] in French
    B1: Verbs Tenses & Conjugation
    Conjugate aller in the conditional present in French (Le Conditionnel Présent)
    B1: Numbers, Time & Date
    Expressing dimensions and measurements in French (French Numbers)
    B1: Idioms, Idiomatic Usage, and Structures
    Using "si" + L'Imparfait in hypothetical sentences with Le Conditionnel Présent
    B1: Verbs Tenses & Conjugation
    Conjugate savoir in the future tense in French (Le Futur Simple)
    En + "-ant" = While/by + "-ing" in French (Gerund/Le Gérondif)
    Conjugate valoir in the present tense in French (Le Présent)
    B1: Numbers, Time & Date
    Expressing fractions in French - general (French Numbers)
    B1: Verbs Tenses & Conjugation
    Conjugate courir in the future tense in French (Le Futur Simple)
    B1: Nouns & Articles
    Animals names are often different for male, female and baby in French
    B1: Verbs Tenses & Conjugation
    Conjugate mourir in the present tense in French (Le Présent)
    Conjugate apparaître in the compound past in French (Le Passé Composé)
    B1: Negative Words & Constructions
    Omitting the "ne" in informal negative sentences in French (French Negations)
    B1: Idioms, Idiomatic Usage, and Structures
    Rappeler [à quelqu'un] = to remind [someone] in French
    B1: Verbs Tenses & Conjugation
    Conjugate acquérir and other irregular -QUÉRIR verbs in the present tense in French (Le Présent)
    Conjugate regular verbs in the subjunctive present in French (Le Subjonctif Présent)
    B2: Nouns & Articles
    Plus de ... que/Moins de ... que/Autant de ... que = More ... than/Less ... than/As much/many ... as (Comparisons with Nouns in French)
    B2: Verbs Tenses & Conjugation
    Special cases when the past participle agrees (in number & gender) when used with 'avoir' in the compound past in French (Le Passé Composé)
    B2: Pronouns
    Position of Double Pronouns in French - Direct Object Pronoun + Indirect Object Pronoun
    B2: Verbs Tenses & Conjugation
    Conjugate être in the subjunctive present in French (Le Subjonctif Présent)
    B2: Pronouns
    Dans lequel/laquelle : alternative to où with places (French Relative Pronouns)
    B2: Verbs Tenses & Conjugation
    Entrer can be used with avoir or être in compound tenses depending on its meaning in French (Le Passé Composé)
    B2: Prepositions & Conjunctions
    Depuis que + [conjugated verb] = (Ever) since + [conjugated verb] in French
    B2: Verbs Tenses & Conjugation
    Sortir can be used with avoir or être in Le Passé Composé depending on its meaning in French
    B2: Prepositions & Conjunctions
    Malgré/En dépit de = Despite/In spite of in French
    B2: Verbs Tenses & Conjugation
    Conjugate aller in the subjunctive present in French (Le Subjonctif Présent)
    B2: Pronouns
    Position of Double Pronouns in French - Reflexive Pronoun + Direct Object Pronoun
    B2: Verbs Tenses & Conjugation
    Conjugate faire in the subjunctive present in French (Le Subjonctif Présent)
    B2: Pronouns
    Tout ce qui/Tout ce que = All/everything that (French Relative Pronouns)
    B2: Verbs Tenses & Conjugation
    Descendre can be used with avoir or être in compound tenses depending on its meaning in French (Le Passé Composé)
    B2: Adjectives & Adverbs
    Forming the superlative of French adjectives in complex cases
    B2: Verbs Tenses & Conjugation
    Conjugate avoir in the subjunctive present in French (Le Subjonctif Présent)
    B2: Adjectives & Adverbs
    Ainsi que = as well as, just as vs the way that in French
    B2: Verbs Tenses & Conjugation
    Monter can be used with avoir or être in Le Passé Composé depending on its meaning in French
    Conjugate prendre and derivatives in the subjunctive present in French (Le Subjonctif Présent)
    B2: Idioms, Idiomatic Usage, and Structures
    Faire + [infinitive] = to have something done in French (Causative)
    B2: Verbs Tenses & Conjugation
    Conjugate cueillir and derivatives in the future tense in French (Le Futur Simple)
    Il faut que + the subjunctive mood (Le Subjonctif) in French
    B2: Pronouns
    Position of Double Pronouns in French - Indirect Object Pronoun + "en"
    B2: Verbs Tenses & Conjugation
    Retourner can be used with avoir or être in compound tenses depending on its meaning in French (Le Passé Composé)
    B2: Pronouns
    Position of Double Pronouns in French - Direct Object Pronoun + "y"
    B2: Verbs Tenses & Conjugation
    Vouloir que + the subjunctive mood (Le Subjonctif) = To want someone to do something in French
    Conjugate pouvoir in the subjunctive present in French (Le Subjonctif Présent)
    B2: Pronouns
    Using [preposition] + qui/lequel/laquelle/etc = on what/behind whom/beside which/etc (French Relative Pronouns)
    B2: Verbs Tenses & Conjugation
    Rentrer can be used with avoir or être in compound tenses depending on its meaning in French (Le Passé Composé)
    B2: Idioms, Idiomatic Usage, and Structures
    "Penser/trouver/savoir/croire/prétendre que" are followed with the indicative mood (L'Indicatif) in affirmative sentences BUT with the subjunctive mood (Le Subjonctif) in negative ones
    B2: Verbs Tenses & Conjugation
    Conjugate venir/tenir and derivatives in the subjunctive present in French (Le Subjonctif Présent)
    B2: Prepositions & Conjunctions
    Soit ... soit ... = Either ... or...
    B2: Verbs Tenses & Conjugation
    Conjugate savoir in the subjunctive present in French (Le Subjonctif Présent)
    Aimer que/détester que + the subjunctive mood (Le Subjonctif) = to like/hate that in French
    Conjugate irregular être/avoir/savoir in the imperative mood in French (L'Impératif)
    B2: Pronouns
    Dont = Including/[quantity] of which (French Relative Pronouns)
    B2: Verbs Tenses & Conjugation
    Repasser can be used with avoir or être in compound tenses depending on its meaning in French (Le Passé Composé)
    B2: Pronouns
    Position of Double Pronouns in French - in affirmative commands in the imperative mood (L'Impératif)
    B2: Verbs Tenses & Conjugation
    J'allais + [infinitive] to express the near future in the past in French
    B2: Prepositions & Conjunctions
    Pour que + the subjunctive mood (Le Subjonctif) = So that.../In order that... in French
    B2: Verbs Tenses & Conjugation
    Conjugate regular -er, -ir, -dre verbs (+ avoir) in the pluperfect tense in French (Le Plus-que-Parfait)
    B2: Adjectives & Adverbs
    Ce, cet, cette, ces + [durée] -là/-ci = that/those or this/these + [duration] (French Demonstrative Adjectives)
    B2: Verbs Tenses & Conjugation
    Conjugate être/avoir/faire/prendre/vouloir (+ avoir) in the pluperfect tense in French (Le Plus-que-Parfait)
    B2: Prepositions & Conjunctions
    Avant de + infinitive = Before + -ing in French
    B2: Verbs Tenses & Conjugation
    Conjugate verbs (+ être) in the pluperfect tense in French (Le Plus-que-Parfait)
    B2: Idioms, Idiomatic Usage, and Structures
    Attendre quelqu'un vs s'attendre à quelque chose = to wait vs to expect in French
    B2: Verbs Tenses & Conjugation
    Conjugate reflexive verbs in the pluperfect tense in French (Le Plus-que-Parfait)
    Conjugate vouloir in the subjunctive present in French (Le Subjonctif Présent)
    Conjugate devoir in the pluperfect tense in French (Le Plus-que-Parfait)
    B2: Prepositions & Conjunctions
    Dont = Whose (French Relative Pronouns)
    B2: Verbs Tenses & Conjugation
    Conjugate pouvoir in the pluperfect tense in French (Le Plus-que-Parfait)
    B2: Numbers, Time & Date
    Expressing "the day after/the day before" in French with "demain/hier" vs "le lendemain/la veille" vs "le jour suivant/le jour précédent" (French Expressions of Time)
    B2: Verbs Tenses & Conjugation
    Conjugate regular -er, -ir, -dre verbs (+ avoir) in the conditional past in French (Le Conditionnel Passé)
    B2: Prepositions & Conjunctions
    Bien que/quoique + the subjunctive mood (Le Subjonctif) = although/though in French
    B2: Verbs Tenses & Conjugation
    Conjugate verbs with irregular past participles in the conditional past in French (Le Conditionnel Passé)
    B2: Negative Words & Constructions
    Using negations with infinitive verbs in French indirect speech (French Negations)
    B2: Verbs Tenses & Conjugation
    Conjugate verbs (+ être) in the conditional past in French (Le Conditionnel Passé)
    B2: Pronouns
    À + qui, auquel, à laquelle = to whom, what, which (French Relative Pronouns)
    B2: Verbs Tenses & Conjugation
    Conjugate devoir in the conditional past in French = should have (Le Conditionnel Passé)
    Il est [adjectif] que + the subjunctive mood (Le Subjonctif) = It is [adjective] for [someone] to ... in French
    Conjugate pouvoir in the conditional past in French = could have (Le Conditionnel Passé)
    B2: Idioms, Idiomatic Usage, and Structures
    Avoir besoin que + the subjunctive mood (Le Subjonctif) = To need someone to do something in French
    B2: Verbs Tenses & Conjugation
    Conjugate regular -er, -ir, -dre verbs (+ avoir) in the future perfect in French (Le Futur Antérieur)
    Conjugate avoir/être/faire and other irregular verbs in the future perfect in French (Le Futur Antérieur)
    B2: Pronouns
    De qui/dont/duquel = of/about whom, of/about which - with prepositional verbs with "de" (French Relative Pronouns)
    B2: Verbs Tenses & Conjugation
    Conjugate verbs (+ être) in the future perfect in French (Le Futur Antérieur)
    B2: Pronouns
    French reflexive pronouns can be used to express reciprocity - "each other"
    B2: Verbs Tenses & Conjugation
    Conjugate vouloir/pouvoir/devoir in the future perfect in French (Le Futur Antérieur)
    Recognising être in the historic past in French (Le Passé Simple)
    Recognising faire in the historic past in French (Le Passé Simple)
    B2: Questions & Interrogatives
    Comment ça se fait/Comment se fait-il que... ? = How come/How is it that...? (French Questions)
    B2: Verbs Tenses & Conjugation
    Recognising all -er verbs - including aller - in the historic past in French (Le Passé Simple)
    Recognising -ir verbs in the historic past in French (Le Passé Simple)
    Conjugate s'asseoir in the future tense in French (Le Futur Simple)
    Recognising avoir in the historic past in French (Le Passé Simple)
    Recognising regular -dre verbs in the historic past in French (Le Passé Simple)
    B2: Prepositions & Conjunctions
    Merci de / pour = Thank you for in French
    B2: Verbs Tenses & Conjugation
    Conjugate verbs in the subjunctive past in French (Le Subjonctif Passé)
    Recognising voir/vivre in the historic past in French (Le Passé Simple)
    Recognising venir/tenir and derivatives in the historic past in French (Le Passé Simple)
    B2: Idioms, Idiomatic Usage, and Structures
    Expressing "the most/least that I have (ever)..." with a superlative followed by the subjunctive mood in French (Le Subjonctif)
    B2: Pronouns
    Duquel/de laquelle/desquels/desquelles with prepositional phrases with "de" (French Relative Pronouns)
    B2: Verbs Tenses & Conjugation
    Conjugate vouloir in the imperative mood in French (L'Impératif)
    Conjugate haïr in the present tense in French (Le Présent)
    C1: Idioms, Idiomatic Usage, and Structures
    Au cas où + conditional mood (Le Conditionnel) = in case in French
    C1: Prepositions & Conjunctions
    Après que + indicative (L'Indicatif) = After + conjugated verb in French
    C1: Verbs Tenses & Conjugation
    Quand/lorsque/après que/une fois que + future perfect (Le Futur Antérieur) = When/after I've done something in the future (Sequence of Tenses in French)
    Forming La Voix Passive with simple tenses in French (French Passive Voice)
    C1: Prepositions & Conjunctions
    Après avoir fait = After doing in French (auxiliary avoir)
    C1: Verbs Tenses & Conjugation
    Demeurer can be used with avoir or être in compound tenses depending on its meaning in French (Le Passé Composé)
    C1: Prepositions & Conjunctions
    Après être allé = After going in French (auxiliary être)
    C1: Verbs Tenses & Conjugation
    Forming La Voix Passive with compound tenses in French (French Passive Voice)
    Conjugate coudre in the present tense in French (Le Présent)
    C1: Idioms, Idiomatic Usage, and Structures
    Jusqu'à ce que + Le Subjonctif = Until [someone] does [something] in French
    C1: Negative Words & Constructions
    Ne ... point = Not (French Negations)
    C1: Idioms, Idiomatic Usage, and Structures
    Avant que + ne explétif + the subjunctive mood (Le Subjonctif) = Before I do in French
    What is the ne explétif and when to use it in French
    C1: Prepositions & Conjunctions
    Expressing cause with "Pour (+avoir) fait" = For doing/having done in French
    C1: Idioms, Idiomatic Usage, and Structures
    De peur que + ne explétif + the subjunctive mood (Le Subjonctif) = for fear that in French
    C1: Verbs Tenses & Conjugation
    Conjugate moudre in the present tense in French (Le Présent)
    C1: Prepositions & Conjunctions
    Expressing cause with "Pour (+être) allé" = For going/having gone in French
    C1: Idioms, Idiomatic Usage, and Structures
    Sans que (+ ne explétif) + the subjunctive mood (Le Subjonctif) = Without doing in French
    À moins que + ne explétif + the subjunctive mood (Le Subjonctif) = Unless you do in French
    C1: Verbs Tenses & Conjugation
    Conjugate all French -er verbs - including "aller" - in the historic past (Le Passé simple)
    Conjugate être in the historic past in French (Le Passé Simple)
    Conjugate avoir in the historic past in French (Le Passé Simple)
    C1: Negative Words & Constructions
    Ne … guère = Hardly ever (French Negations)
    C1: Verbs Tenses & Conjugation
    Conjugate French -ir verbs in the historic past in French (Le Passé Simple)
    Conjugate faire in the historic past in French (Le Passé Simple)
    C1: Idioms, Idiomatic Usage, and Structures
    Que + the subjunctive mood (Le Subjonctif) = Whether you do something (or not) in French
    C1: Verbs Tenses & Conjugation
    Conjugate regular French -dre verbs in the historic past in French (Le Passé Simple)
    Conjugate voir/vivre in the historic past in French (Le Passé Simple)
    Conjugate venir/tenir and derivatives in the historic past in French (Le Passé Simple)
    Conjugate conduire and other -uire verbs in the historic past in French (Le Passé Simple)
    C1: Pronouns
    Ceci/Cela = this/that (French Demonstrative Pronouns)
    C1: Idioms, Idiomatic Usage, and Structures
    Le temps que + the subjunctive mood (Le Subjonctif) = By the time that in French

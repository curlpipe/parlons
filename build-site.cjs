// Build a self-contained site from checked-in course data. No Python or network at deploy time.
const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
const dest = path.join(__dirname, 'dist')
const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8')
function write(file, body) {
  const target = path.join(dest, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, body)
}
function copy(file, target = file) {
  write(target, fs.readFileSync(path.join(__dirname, file)))
}
function bundle(entry, out, globalName) {
  esbuild.buildSync({
    absWorkingDir: __dirname,
    entryPoints: [entry],
    outfile: path.join(dest, out),
    bundle: true,
    globalName,
    jsx: 'automatic',
    format: 'iife',
    target: 'es2022',
    minify: true,
    legalComments: 'linked',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
}

bundle('src/main.jsx', 'application.js', 'Parlons')
bundle('src/welcome/progress.js', 'welcome-progress.js')
copy('src/welcome/samples.js', 'samples.js')
copy('src/styles/app.css', 'style.css')
for (const file of ['paris.svg', 'lucide-LICENSE.txt', 'welcome.html']) copy(file)
for (const file of ['README.md', 'GPL-2.txt', 'LGPL-LR.txt', 'WordNet-LICENSE.txt'])
  copy('data/sources/' + file, 'sources/' + file)

const data = JSON.parse(read('data/generated/course.json'))
for (const card of Object.values(data.cards)) {
  if (!card.audio) continue
  if (!/^audio\/[a-f0-9]+\.mp3$/.test(card.audio)) throw Error('Unexpected audio path')
  copy(card.audio)
}
require('./scripts/lessons.cjs')(data, read)
require('./scripts/vocabulary.cjs')(data, read)
const scenarios = new Map(
  read('data/browser/scenarios.txt')
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const [phrase, ...situations] = line.split('|')
      return [phrase, situations]
    }),
)
data.scenarios = data.idioms.map(([phrase]) => {
  const prompts = scenarios.get(phrase)
  if (prompts?.length !== 3 || new Set(prompts).size !== 3 || prompts.some((x) => !x.trim()))
    throw Error('Check scenarios for ' + phrase)
  return prompts
})

require('./scripts/idioms.cjs')(data, read)
// The offline entry cannot fetch local JSON. HTTP uses compressed data with
// an immutable URL that changes only when course content changes.
data.imports = JSON.parse(read('data/browser/imports.json'))
const payload = JSON.stringify(data)
const hash = require('node:crypto').createHash('sha256').update(payload).digest('hex').slice(0, 16)
const courseFile = 'course-' + hash + '.bin'
write(courseFile, require('node:zlib').gzipSync(payload))
write('course.js', 'const course = ' + payload)
copy('src/load.js', 'load.js')

// Classic exercise scripts still share one scope with their inline answer handlers.
// Keep this order explicit until the remaining exercises are converted to components.
const engine = [
  'content/icons',
  'engine/verbs',
  'engine/practice',
  'engine/progress',
  'screens/path',
  'content/pack-schema',
  'content/imports',
  'screens/app',
  'screens/decks',
  'screens/manager',
  'practice/drills',
  'screens/placement',
  'content/culture',
  'engine/sentences',
  'screens/today',
  'screens/reference',
  'screens/exams',
  'content/lesson-help',
  'content/guides',
  'practice/grammar-games',
  'storage/backup',
  'storage/vocabulary',
  'engine/activities',
  'practice/prepositions',
  '../data/browser/prepositions',
  'practice/civic',
  'practice/audio',
  'practice/questions',
  'screens/start',
]
const tables = [
  'placement',
  'expressions',
  'grammar',
  'culture',
  'guides',
  'lesson-guides',
  'tense-steps',
]
const authored = tables.map((name) => read('data/browser/' + name + '.js')).join('\n;\n')
const civic = 'const civicLines=' + JSON.stringify(read('data/browser/civic.txt').trim())
write(
  'exercises.js',
  authored +
    '\n;' +
    civic +
    '\n;' +
    engine.map((name) => '// ' + name + '\n' + read('src/' + name + '.js')).join('\n;\n'),
)
write(
  'app.html',
  read('app.html')
    .replaceAll('dist/', '')
    .replace('data-course="course.js"', 'data-course="' + courseFile + '"'),
)
write(
  'index.html',
  read('index.html')
    .replaceAll('dist/', '')
    .replace(
      '</body>',
      `<script>
if(location.protocol!=='file:'){
 const routes={'':'/learn','#first':'/lessons/0','#placement':'/placement','#decks':'/library','#stats':'/statistics'}
 for(const a of document.querySelectorAll('a[href^="app.html"]'))a.href=routes[a.hash]||'/learn'
}
</script></body>`,
    ),
)
console.log('Built dist with ' + data.units.length + ' units.')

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

for (const file of ['WordNet.txt', 'CeCILL-C.html', 'README.md', 'senses.json'])
  copy('data/lexicon/' + file)
bundle('src/main.jsx', 'application.js', 'Parlons')
bundle('src/welcome/progress.js', 'welcome-progress.js')

copy('src/styles/app.css', 'style.css')
for (const file of ['paris.svg', 'lucide-LICENSE.txt', 'welcome.html']) copy(file)
for (const file of ['README.md', 'GPL-2.txt', 'LGPL-LR.txt', 'WordNet-LICENSE.txt'])
  copy('data/sources/' + file, 'sources/' + file)

const data = require('./scripts/course.cjs')(read)
write(
  'samples.js',
  'const samples=' +
    JSON.stringify(require('./scripts/course.cjs').samples(data)) +
    ';\n' +
    read('src/welcome/samples.js'),
)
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
  ...require('./scripts/answer-files.cjs').map((name) => 'engine/' + name),
  'engine/practice',
  'engine/progress',
  'screens/path',
  'screens/app',
  'screens/decks',
  'screens/manager',
  'screens/placement',
  'screens/today',
  'screens/reference',
  'screens/exams',
  'storage/backup',
  'engine/activities',
  'engine/global',
  'screens/tutorial',
  'practice/audio',
  'practice/conjitable',
  'practice/questions',
  'screens/start',
]
write(
  'exercises.js',
  'const {modules,cards,verbs,idioms}=course;\n' +
    'const lexicalEdges=' +
    JSON.stringify(JSON.parse(read('data/lexicon/senses.json'))) +
    ';\n' +
    engine.map((name) => read('src/' + name + '.js')).join('\n;\n'),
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

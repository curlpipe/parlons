// Build a self-contained site from checked-in course data. No Python or network at deploy time.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { gzipSync } = require('node:zlib')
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
const fingerprint = (body) => createHash('sha256').update(body).digest('hex').slice(0, 16)
function versioned(name, body) {
  const { name: stem, ext } = path.parse(name)
  const cached = stem + '-' + fingerprint(body) + ext
  write(name, body)
  write(cached, body)
  return cached
}
function bundle(entry, out, globalName, cacheable = false) {
  const result = esbuild.buildSync({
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
    write: false,
  })
  let asset = out
  for (const file of result.outputFiles) {
    const name = path.basename(file.path)
    if (name === out && cacheable) asset = versioned(name, file.contents)
    else write(name, file.contents)
  }
  return asset
}

for (const file of ['WordNet.txt', 'CeCILL-C.html', 'README.md', 'senses.json'])
  copy('data/lexicon/' + file)
const application = bundle('src/main.jsx', 'application.js', 'Parlons', true)
bundle('src/welcome/progress.js', 'welcome-progress.js')

const stylesheet = versioned('style.css', read('src/styles/app.css'))
for (const file of ['paris.svg', 'lucide-LICENSE.txt', 'welcome.html']) copy(file)
const figures = fs.readdirSync(path.join(__dirname, 'data/course/figures'))
for (const file of figures) copy('data/course/figures/' + file, 'lesson-figures/' + file)
const icons = fs.readdirSync(path.join(__dirname, 'src/pwa/icons'))
for (const file of icons) copy('src/pwa/icons/' + file, 'icons/' + file)
copy('src/pwa/manifest.webmanifest', 'manifest.webmanifest')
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
const courseAssets = []
function courseAsset(data) {
  const payload = JSON.stringify(data)
  const name = 'course-' + fingerprint(payload) + '.bin'
  write(name, gzipSync(payload))
  courseAssets.push(name)
  return name
}
const courseFile = courseAsset(require('./scripts/course-parts.cjs')(data, courseAsset))
write('course.js', 'const course = ' + JSON.stringify(data))
const loader = versioned('load.js', read('src/load.js'))

// The course and exercise controllers initialise in dependency order before mounting React.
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
  'practice/verification',
  'practice/questions',
  'screens/start',
]
const exercises = versioned(
  'exercises.js',
  'const {modules,cards,verbs,idioms}=course;\n' +
    'const lexicalEdges=' +
    JSON.stringify(JSON.parse(read('data/lexicon/senses.json'))) +
    ';\n' +
    engine.map((name) => read('src/' + name + '.js')).join('\n;\n'),
)
const pwaHead = read('src/pwa/head.html').trim()
write(
  'app.html',
  read('app.html')
    .replace('<!-- PWA -->', pwaHead)
    .replaceAll('dist/application.js', application)
    .replaceAll('dist/exercises.js', exercises)
    .replaceAll('dist/style.css', stylesheet)
    .replaceAll('dist/load.js', loader)
    .replaceAll('dist/', '')
    .replace('data-course="course.js"', 'data-course="' + courseFile + '"'),
)
write(
  'index.html',
  read('index.html')
    .replace('<!-- PWA -->', pwaHead)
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

const shellUrl = '/app.html?pwa-shell'
const pwaAssets = [
  application,
  stylesheet,
  exercises,
  loader,
  ...courseAssets,
  'paris.svg',
  'manifest.webmanifest',
  ...icons.map((file) => 'icons/' + file),
  ...figures.map((file) => 'lesson-figures/' + file),
]
const worker = read('src/pwa/worker.js')
const release = createHash('sha256').update(worker)
for (const file of ['app.html', ...pwaAssets]) {
  release.update(file).update(fs.readFileSync(path.join(dest, file)))
}
const cacheName = 'parlons-pwa-' + release.digest('hex').slice(0, 16)
write(
  'sw.js',
  `const cacheName = ${JSON.stringify(cacheName)}\n` +
    `const shellUrl = ${JSON.stringify(shellUrl)}\n` +
    `const precache = ${JSON.stringify([shellUrl, ...pwaAssets.map((asset) => '/' + asset)])}\n` +
    worker,
)
console.log('Built dist with ' + data.units.length + ' units.')

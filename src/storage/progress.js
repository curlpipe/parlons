import Dexie from 'dexie'

// The JSON backup remains the portable format. On disk, growing collections
// are keyed independently so answering a question never rewrites years of logs.
const disk = new Dexie('parlons-course-v2')
disk.version(1).stores({
  profile: '',
  log: '++',
  reviews: '',
  history: '',
  seen: '',
  mastery: '',
})
const maps = ['reviews', 'history', 'seen', 'mastery']
const dirty = Object.fromEntries(maps.map((name) => [name, new Set()]))
let localOnly = false
let logRef
let savedLength = 0
let pending = Promise.resolve()
let needsRecovery = false

export function changed(collection, key) {
  dirty[collection].add(key)
}

function metadata(snapshot) {
  const result = { ...snapshot }
  for (const key of [...maps, 'log']) delete result[key]
  return structuredClone(result)
}

function report(message) {
  let notice = document.getElementById('warning')
  if (!notice) {
    notice = document.createElement('div')
    notice.id = 'warning'
    notice.setAttribute('role', 'alert')
    document.body.prepend(notice)
  }
  notice.textContent = message
}

async function readDisk(onStage) {
  return disk.transaction('r', disk.tables, async () => {
    const snapshot = await disk.profile.get('current')
    if (!snapshot) return null
    onStage?.('Reading practice history…')
    // Older stores contain individual answers. Imports pack consecutive answers
    // together so restoring a long history needs far fewer IndexedDB records.
    snapshot.log = (await disk.log.toArray()).flat()
    onStage?.('Restoring lesson progress and reviews…')
    for (const name of maps) {
      const table = disk.table(name)
      // Both queries use primary-key order within the same read transaction.
      const [keys, values] = await Promise.all([table.toCollection().primaryKeys(), table.toArray()])
      const map = Object.create(null)
      for (let i = 0; i < keys.length; i++) if (Array.isArray(keys[i])) Object.assign(map, values[i])
      for (let i = 0; i < keys.length; i++) if (typeof keys[i] === 'string') map[keys[i]] = values[i]
      // Older imports wrote mastery as string keys and later saves used numbers.
      for (let i = 0; i < keys.length; i++) if (typeof keys[i] === 'number') map[keys[i]] = values[i]
      snapshot[name] = map
    }
    return snapshot
  })
}

// A returning visitor only needs a resume link. Leave large tables on disk
// until they open the course or explicitly download a backup.
export async function hasProgress() {
  try {
    const status = await disk.transaction('r', disk.profile, disk.log, disk.seen, async () => {
      const profile = await disk.profile.get('current')
      if (!profile) return null
      return Boolean(
        profile.done?.length ||
        profile.testScores ||
        (await disk.log.count()) ||
        (await disk.seen.count()),
      )
    })
    if (status !== null) return status
  } catch {
    // readProgress handles storage permissions and the legacy fallback.
  }
  const saved = await readProgress()
  return Boolean(
    saved?.log?.length ||
    saved?.done?.length ||
    saved?.testScores ||
    Object.keys(saved?.seen || {}).length,
  )
}

export async function readProgress(onStage) {
  let snapshot
  try {
    snapshot = await readDisk(onStage)
  } catch (error) {
    console.warn('IndexedDB unavailable', error)
    localOnly = true
    report('IndexedDB is unavailable. Using browser local storage where possible.')
  }
  if (!snapshot) {
    try {
      snapshot = JSON.parse(localStorage.getItem('parlons-course-v2') || 'null')
    } catch {
      report('Could not read local progress. Check your browser permissions.')
    }
    // Keep the original backup intact until an atomic migration succeeds.
    if (snapshot && !localOnly) needsRecovery = true
  }
  logRef = snapshot?.log
  savedLength = logRef?.length || 0
  return snapshot
}

async function write(snapshot, replace, updates, entries, resetLog, onLogProgress) {
  if (localOnly) {
    localStorage.setItem('parlons-course-v2', JSON.stringify(snapshot))
    return
  }
  await disk.transaction('rw', disk.tables, async () => {
    await disk.profile.put(metadata(snapshot), 'current')
    if (resetLog) await disk.log.clear()
    if (replace) {
      for (let offset = 0; offset < entries.length; offset += 16384) {
        const end = Math.min(offset + 16384, entries.length)
        const blocks = []
        for (let start = offset; start < end; start += 512) {
          blocks.push(entries.slice(start, Math.min(start + 512, end)))
        }
        await disk.log.bulkAdd(blocks)
        onLogProgress?.(end, entries.length)
      }
    } else if (entries.length) {
      await disk.log.bulkAdd(entries)
    }
    for (const name of maps) {
      const table = disk.table(name)
      if (replace) {
        await table.clear()
        // Array keys are reserved for imported blocks; per-item updates use
        // string or numeric keys and override the imported baseline on read.
        const values = Object.entries(snapshot[name] || {})
        for (let offset = 0; offset < values.length; offset += 4096) {
          const block = Object.fromEntries(values.slice(offset, offset + 4096))
          await table.put(block, [offset])
        }
        continue
      }
      const records = updates[name]
      if (records.length)
        await table.bulkPut(
          records.map((r) => r[1]),
          records.map((r) => r[0]),
        )
    }
  })
}

// One queue orders normal saves and imports. Capture changed values now, before
// another answer can mutate them. A failed save forces a complete retry.
export function saveProgress(snapshot, replace = false, onLogProgress) {
  if (needsRecovery) {
    replace = true
    needsRecovery = false
  }
  const sourceLog = snapshot.log
  if (replace || localOnly) snapshot = structuredClone(snapshot)
  const resetLog = replace || logRef !== snapshot.log || snapshot.log.length < savedLength
  const updates = {}
  for (const name of maps) {
    updates[name] = Array.from(dirty[name], (key) => [key, structuredClone(snapshot[name]?.[key])])
    dirty[name].clear()
  }
  const entries = replace ? [] : snapshot.log.slice(resetLog ? 0 : savedLength)
  const meta = metadata(snapshot)
  logRef = sourceLog
  savedLength = logRef.length
  const commit = async () => {
    if (replace || needsRecovery) {
      await write(snapshot, true, updates, snapshot.log, true, onLogProgress)
    } else await write(localOnly ? snapshot : meta, false, updates, entries, resetLog)
    needsRecovery = false
  }
  const result = pending.then(commit)
  pending = result.catch((error) => {
    needsRecovery = true
    console.error(error)
    report('Unable to save progress. Download a backup from Statistics before closing this page.')
  })
  return result
}
export function flushProgress() {
  return pending
}

export function download(snapshot) {
  if (!snapshot) return
  const link = document.createElement('a')
  link.download = 'parlons-progress.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot)], { type: 'application/json' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}

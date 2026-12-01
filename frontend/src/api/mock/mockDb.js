import { createSeed, SEED_VERSION } from './seed'
import { hashPassword } from './utils'

/**
 * Demo Mode database: plain JavaScript objects saved in localStorage so a
 * visitor's bookings survive a page refresh. localStorage can be blocked, so
 * every access is wrapped in try/catch and the data then lives in memory only.
 */
const STORAGE_KEY = 'novacare.demoDb'

let db = null

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeStorage(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Storage full or blocked: keep working in memory
  }
}

async function buildFromSeed() {
  const seed = createSeed()
  // Never keep plain passwords, even demo ones
  seed.users = await Promise.all(
    seed.users.map(async ({ password, ...user }) => ({ ...user, passwordHash: await hashPassword(password) })),
  )
  return seed
}

/** Returns the demo database, creating it from the seed on first use. */
export async function getDb() {
  if (db) return db
  const stored = readStorage()
  if (stored?.version === SEED_VERSION) {
    db = stored
    return db
  }
  db = await buildFromSeed()
  writeStorage(db)
  return db
}

/** Saves the current state (call after every change). */
export function saveDb() {
  if (db) writeStorage(db)
}

/** Next id for a table, like AUTO_INCREMENT. */
export function nextId(table) {
  const id = db.nextIds[table]
  db.nextIds[table] = id + 1
  return id
}

/** "Reset demo data" button: back to the original seed. */
export async function resetDemoData() {
  db = await buildFromSeed()
  writeStorage(db)
}

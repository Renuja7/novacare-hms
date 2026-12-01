#!/usr/bin/env node
/**
 * One-time script: downloads openly licensed photos from the Openverse API
 * (https://api.openverse.org) into public/images/ and writes public/images/CREDITS.md.
 *
 *   npm run images:download
 *
 * - No API key needed. Uses only built-in Node features (fetch, fs). No npm packages.
 * - Only licenses that allow commercial use and modification (CC0, PDM, CC BY, CC BY-SA).
 * - Skips files that already exist, so it is safe to run again.
 * - Waits about 1 second between requests (anonymous rate limit).
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const IMAGES_DIR = join(FRONTEND_DIR, 'public', 'images')
const CREDITS_JSON = join(IMAGES_DIR, 'credits.json')
const CREDITS_MD = join(IMAGES_DIR, 'CREDITS.md')

const API = 'https://api.openverse.org/v1/images/'
const USER_AGENT = 'NovaCareHMS/1.0 (portfolio project; https://github.com/Renuja7/novacare-hms)'
const REQUEST_GAP_MS = 1100
const MAX_FILE_BYTES = 6 * 1024 * 1024

/**
 * Only StockSnap (CC0 stock photos with models, made for websites). Personal photo
 * sources like Flickr returned real patients, real hospital logos and unrelated images.
 */
const SOURCE = 'stocksnap'

/**
 * queries are tried in order until one gives a good result.
 * orientation: portrait | landscape | square. minWidth: smallest accepted width.
 * Doctors use initials avatars (photos of strangers with made-up names would look fake).
 */
const TARGETS = [
  { file: 'hero-doctor.jpg', queries: ['smiling doctor', 'doctor'], orientation: 'portrait', minWidth: 1200 },
  { file: 'facilities/pharmacy.jpg', queries: ['pharmacy', 'medicine', 'pills'], orientation: 'landscape', minWidth: 1200 },
  { file: 'facilities/rooms.jpg', queries: ['hospital room', 'hospital waiting'], orientation: 'landscape', minWidth: 1200 },
  // Reviewed StockSnap photos, fetched by their Openverse id so the result never changes
  { file: 'facilities/consultation.jpg', openverseId: 'a4724431-6805-4b40-a80d-d878491dfedc' }, // Doctor Patient
  { file: 'facilities/medical-team.jpg', openverseId: '679f9d68-20b0-42b2-8326-4d6b93f82bda' }, // Medical Staff
  { file: 'facilities/nursing.jpg', openverseId: '2adddba5-a019-43ce-a486-53f2dede44fb' }, // Caregiver Nurse
  { file: 'facilities/diagnostics.jpg', openverseId: '893b3638-0f08-4759-90ac-31f1d3dadba1' }, // Ear Exam
]

/** Openverse aspect_ratio filter for each orientation. */
const ASPECT = { portrait: 'tall', landscape: 'wide', square: 'square' }

/** Words that hint at light, white or green tones (Openverse has no colour data). */
const TONE_WORDS = ['white', 'bright', 'light', 'green', 'clean', 'modern', 'smile', 'smiling']

const LICENSE_NAMES = { cc0: 'CC0 1.0', pdm: 'Public Domain Mark 1.0', by: 'CC BY', 'by-sa': 'CC BY-SA' }

// ---------- Helpers ----------

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let lastRequest = 0

/** fetch with our User-Agent and at least ~1 second between requests. */
async function politeFetch(url) {
  const wait = lastRequest + REQUEST_GAP_MS - Date.now()
  if (wait > 0) await sleep(wait)
  lastRequest = Date.now()
  return fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(30000) })
}

async function search(query, orientation) {
  const params = new URLSearchParams({
    q: query,
    license_type: 'commercial,modification',
    page_size: '20',
    aspect_ratio: ASPECT[orientation],
    source: SOURCE,
  })
  const response = await politeFetch(`${API}?${params}`)
  if (response.status === 429) throw new Error('Openverse rate limit reached. Wait a few minutes and run again.')
  if (!response.ok) throw new Error(`Openverse search failed for "${query}" (HTTP ${response.status})`)
  return (await response.json()).results ?? []
}

/** Details of one Openverse image by id. */
async function getById(id) {
  const response = await politeFetch(`${API}${id}/`)
  if (!response.ok) throw new Error(`Openverse image ${id} not found (HTTP ${response.status})`)
  return response.json()
}

function isJpeg(result) {
  const type = (result.filetype ?? '').toLowerCase()
  return type === 'jpg' || type === 'jpeg' || (!type && /\.jpe?g($|\?)/i.test(result.url ?? ''))
}

function matchesOrientation(result, orientation) {
  if (!result.width || !result.height) return false
  const ratio = result.width / result.height
  if (orientation === 'portrait') return ratio < 0.95
  if (orientation === 'landscape') return ratio > 1.1
  return ratio >= 0.8 && ratio <= 1.25
}

/** Higher is better: big enough (but not huge), tone words in title/tags. */
function score(result, minWidth) {
  const words = `${result.title ?? ''} ${(result.tags ?? []).map((tag) => tag.name).join(' ')}`.toLowerCase()
  const toneHits = TONE_WORDS.filter((word) => words.includes(word)).length
  const sizeScore = Math.min(result.width / (minWidth * 2), 1) - (result.width > 5000 ? 0.5 : 0)
  return toneHits * 0.5 + sizeScore
}

function licenseLabel(result) {
  const name = LICENSE_NAMES[result.license] ?? result.license?.toUpperCase() ?? 'Unknown'
  return result.license_version && !name.includes(result.license_version) ? `${name} ${result.license_version}` : name
}

/** Downloads one image; returns its size, or null if it is too big or fails. */
async function download(url, path) {
  const response = await politeFetch(url)
  if (!response.ok) return null
  const length = Number(response.headers.get('content-length') ?? 0)
  if (length > MAX_FILE_BYTES) return null
  const bytes = Buffer.from(await response.arrayBuffer())
  if (bytes.length > MAX_FILE_BYTES || bytes.length < 10_000) return null
  // JPEG files start with FF D8
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, bytes)
  return bytes.length
}

function loadCredits() {
  try {
    return JSON.parse(readFileSync(CREDITS_JSON, 'utf8'))
  } catch {
    return {}
  }
}

function escapeMd(text) {
  return String(text ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()
}

function writeCredits(credits) {
  writeFileSync(CREDITS_JSON, `${JSON.stringify(credits, null, 2)}\n`)
  const rows = Object.entries(credits)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([file, c]) => {
      const creator = c.creatorUrl ? `[${escapeMd(c.creator)}](${c.creatorUrl})` : escapeMd(c.creator || 'Unknown')
      return `| \`${file}\` | ${escapeMd(c.title) || 'Untitled'} | ${creator} | [${c.license}](${c.licenseUrl}) | [Source](${c.sourceUrl}) |`
    })
  const markdown = [
    '# Image credits',
    '',
    'Photos were found with [Openverse](https://openverse.org) and are used under the licenses below.',
    'CC BY and CC BY-SA licenses require attribution, which this file provides. Images may be cropped',
    'on the website (CSS object-fit). No endorsement by the creators is implied.',
    '',
    '| File | Title | Creator | License | Source |',
    '|---|---|---|---|---|',
    ...rows,
    '',
    'Downloaded with `npm run images:download` (frontend/scripts/download-images.mjs).',
    '',
  ].join('\n')
  writeFileSync(CREDITS_MD, markdown)
}

function formatSize(bytes) {
  if (!bytes) return '-'
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${Math.round(bytes / 1024)} KB`
}

// ---------- Main ----------

async function main() {
  mkdirSync(IMAGES_DIR, { recursive: true })
  const credits = loadCredits()

  // --credits-only: drop entries whose file was deleted and rewrite CREDITS.md, no downloads
  if (process.argv.includes('--credits-only')) {
    for (const file of Object.keys(credits)) {
      if (!existsSync(join(IMAGES_DIR, file))) delete credits[file]
    }
    writeCredits(credits)
    console.log(`Credits rewritten for ${Object.keys(credits).length} file(s).`)
    return
  }
  const usedIds = new Set(Object.values(credits).map((c) => c.openverseId))
  const searchCache = new Map()
  const report = []

  for (const target of TARGETS) {
    const path = join(IMAGES_DIR, target.file)
    if (existsSync(path)) {
      report.push({ file: target.file, bytes: statSync(path).size, license: credits[target.file]?.license, status: 'skipped (exists)' })
      continue
    }

    let saved = null
    if (target.openverseId) {
      const candidate = await getById(target.openverseId)
      const bytes = candidate.url && isJpeg(candidate) ? await download(candidate.url, path) : null
      if (bytes) saved = { candidate, bytes, query: 'by id' }
    }
    for (const query of saved ? [] : (target.queries ?? [])) {
      const cacheKey = `${query}|${target.orientation}`
      if (!searchCache.has(cacheKey)) {
        searchCache.set(cacheKey, await search(query, target.orientation))
      }

      const candidates = searchCache
        .get(cacheKey)
        .filter((result) => result.url && !usedIds.has(result.id))
        .filter(isJpeg)
        .filter((result) => result.width >= target.minWidth)
        .filter((result) => matchesOrientation(result, target.orientation))
        .sort((a, b) => score(b, target.minWidth) - score(a, target.minWidth))

      for (const candidate of candidates.slice(0, 5)) {
        const bytes = await download(candidate.url, path)
        usedIds.add(candidate.id)
        if (bytes) {
          saved = { candidate, bytes, query }
          break
        }
      }
      if (saved) break
    }

    if (!saved) {
      report.push({ file: target.file, bytes: 0, license: '', status: `NO GOOD RESULT for ${target.queries.map((q) => `"${q}"`).join(', ')}` })
      continue
    }

    const { candidate, bytes } = saved
    credits[target.file] = {
      openverseId: candidate.id,
      title: candidate.title,
      creator: candidate.creator,
      creatorUrl: candidate.creator_url,
      license: licenseLabel(candidate),
      licenseUrl: candidate.license_url,
      sourceUrl: candidate.foreign_landing_url,
      provider: candidate.provider,
      width: candidate.width,
      height: candidate.height,
    }
    report.push({
      file: target.file,
      bytes,
      license: credits[target.file].license,
      status: `downloaded (${candidate.width}x${candidate.height}, "${saved.query}": ${candidate.title})`,
    })
  }

  writeCredits(credits)

  console.log('\nImages in public/images:')
  for (const item of report) {
    console.log(`  ${item.file.padEnd(26)} ${formatSize(item.bytes).padStart(8)}  ${(item.license ?? '').padEnd(16)} ${item.status}`)
  }
  console.log(`\nCredits written to ${relative(FRONTEND_DIR, CREDITS_MD)}`)
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`)
  process.exit(1)
})

/**
 * Host half of the Honor of Kings hero wallpaper bundle.
 *
 * It owns the catalog, refreshes it from the official public files, serves the
 * catalog to the Client half, and proxies the official CDN images so the page
 * can display them same-origin regardless of the page's CSP.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { diffCatalogs, fetchOfficialCatalog, isCatalog } from './lib/catalog.js'

const PACKAGE_ROOT = path.dirname(fileURLToPath(import.meta.url))
const BUNDLED_CATALOG = path.join(PACKAGE_ROOT, 'data', 'catalog.json')
const ROUTE_PREFIX = '/hok-wallpapers'

const REFRESH_AFTER_MS = 6 * 60 * 60 * 1000
const RETRY_AFTER_FAILURE_MS = 5 * 60 * 1000
const AUTO_CHECK_INTERVAL_MS = 30 * 60 * 1000
const MAX_CATALOG_BYTES = 8 * 1024 * 1024
const MAX_IMAGE_BYTES = 16 * 1024 * 1024
const MAX_IMAGE_CACHE_BYTES = 96 * 1024 * 1024
const IMAGE_VARIANTS = new Set(['a', 'b', 'e'])

const IMAGE_HEADERS = {
  accept: 'image/avif,image/webp,image/jpeg,image/*;q=0.8,*/*;q=0.5',
  referer: 'https://pvp.qq.com/',
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
}

function readCatalogFile(file) {
  try {
    const stat = fs.statSync(file)
    if (!stat.isFile() || stat.size > MAX_CATALOG_BYTES) return null
    const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
    const value = JSON.parse(text)
    return isCatalog(value) ? value : null
  } catch {
    return null
  }
}

function cachePath() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  return path.join(home, 'hok-wallpapers', 'catalog.json')
}

function isNewerCatalog(candidate, current) {
  if (!candidate || !current) return Boolean(candidate)
  return Date.parse(candidate.meta?.builtAt ?? '') > Date.parse(current.meta?.builtAt ?? '')
}

class LruImageCache {
  constructor(maxBytes) {
    this.maxBytes = maxBytes
    this.bytes = 0
    this.map = new Map()
  }

  get(key) {
    const value = this.map.get(key)
    if (!value) return undefined
    this.map.delete(key)
    this.map.set(key, value)
    return value
  }

  set(key, value) {
    const existing = this.map.get(key)
    if (existing) {
      this.bytes -= existing.buffer.length
      this.map.delete(key)
    }
    this.map.set(key, value)
    this.bytes += value.buffer.length
    while (this.bytes > this.maxBytes && this.map.size > 0) {
      const oldestKey = this.map.keys().next().value
      const oldest = this.map.get(oldestKey)
      this.map.delete(oldestKey)
      if (oldest) this.bytes -= oldest.buffer.length
    }
  }
}

class CatalogStore {
  constructor() {
    this.cacheFile = cachePath()
    this.bundled = readCatalogFile(BUNDLED_CATALOG)
    this.cached = readCatalogFile(this.cacheFile)
    const useCached = Boolean(this.cached) && isNewerCatalog(this.cached, this.bundled)
    const initial = useCached ? this.cached : this.bundled
    if (!initial) {
      throw new Error('内置壁纸目录缺失或损坏，请重新安装王者荣耀壁纸插件')
    }
    this.catalog = initial
    this.catalogOrigin = useCached ? 'cache' : 'bundled'
    this.lastSyncedAt = useCached ? (initial.meta?.checkedAt ?? initial.meta?.builtAt ?? null) : null
    this.pending = null
    this.lastError = null
    this.lastFailureAt = 0
    this.lastSummary = null
    this.imageIndex = new Map()
    this.imageCache = new LruImageCache(MAX_IMAGE_CACHE_BYTES)
    this.imageInflight = new Map()
    this.rebuildImageIndex()
  }

  rebuildImageIndex() {
    const index = new Map()
    for (const hero of this.catalog.heroes) {
      for (const skin of hero.skins) {
        index.set(skin.key, {
          a: skin.a || '',
          b: skin.b || '',
          e: skin.e || '',
          label: `${hero.name}-${skin.name}`,
        })
      }
    }
    this.imageIndex = index
  }

  isStale() {
    const checked = Date.parse(this.catalog.meta?.checkedAt ?? this.catalog.meta?.builtAt ?? '')
    return !Number.isFinite(checked) || Date.now() - checked > REFRESH_AFTER_MS
  }

  publicCatalog() {
    return {
      ...this.catalog,
      meta: {
        ...this.catalog.meta,
        syncing: Boolean(this.pending),
        stale: this.isStale(),
        lastError: this.lastError,
        lastSummary: this.lastSummary,
        lastSyncedAt: this.lastSyncedAt,
        catalogOrigin: this.catalogOrigin,
        autoRefreshHours: REFRESH_AFTER_MS / (60 * 60 * 1000),
      },
    }
  }

  saveCache() {
    try {
      fs.mkdirSync(path.dirname(this.cacheFile), { recursive: true })
      const temp = `${this.cacheFile}.${process.pid}.${Date.now()}.tmp`
      fs.writeFileSync(temp, JSON.stringify(this.catalog), 'utf8')
      fs.renameSync(temp, this.cacheFile)
    } catch (error) {
      // A read-only profile or a temporary filesystem error must not discard an
      // update that is already live in memory.
      console.warn('[hok-wallpapers] failed to write the catalog cache:', error?.message ?? error)
    }
  }

  ensureFresh() {
    if (this.pending) return this.pending
    if (Date.now() - this.lastFailureAt < RETRY_AFTER_FAILURE_MS) return null
    if (!this.isStale()) return null
    return this.refresh()
  }

  refresh() {
    if (this.pending) return this.pending
    const run = this.runRefresh()
    this.pending = run
    const clear = () => {
      if (this.pending === run) this.pending = null
    }
    run.then(clear, clear)
    return run
  }

  async runRefresh() {
    try {
      const next = await fetchOfficialCatalog({ now: Date.now() })
      const summary = diffCatalogs(this.catalog, next)
      this.catalog = next
      this.lastSyncedAt = next.meta.checkedAt ?? next.meta.builtAt ?? null
      this.catalogOrigin = 'live'
      this.lastError = null
      this.lastFailureAt = 0
      this.lastSummary = summary
      this.rebuildImageIndex()
      this.saveCache()
      return summary
    } catch (error) {
      this.lastFailureAt = Date.now()
      this.lastError = error instanceof Error ? error.message : String(error)
      throw error
    }
  }

  async getImage(key, variant) {
    const entry = this.imageIndex.get(key)
    if (!entry) return null
    const url = entry[variant]
    if (!url) return null
    const cacheKey = `${variant}:${url}`
    const cached = this.imageCache.get(cacheKey)
    if (cached) return cached
    let pending = this.imageInflight.get(cacheKey)
    if (!pending) {
      pending = this.fetchImage(url)
      this.imageInflight.set(cacheKey, pending)
      const clear = () => {
        if (this.imageInflight.get(cacheKey) === pending) this.imageInflight.delete(cacheKey)
      }
      pending.then(clear, clear)
    }
    const value = await pending
    this.imageCache.set(cacheKey, value)
    return value
  }

  async fetchImage(url) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 25000)
    try {
      const response = await fetch(url, { headers: IMAGE_HEADERS, signal: controller.signal })
      if (!response.ok) throw new Error(`官方图片返回 HTTP ${response.status}`)
      const type = response.headers.get('content-type') ?? ''
      if (!/^image\//i.test(type)) throw new Error('官方图片响应类型异常')
      const declared = Number(response.headers.get('content-length') ?? 0)
      if (Number.isFinite(declared) && declared > MAX_IMAGE_BYTES) {
        throw new Error('官方图片过大，已拒绝载入')
      }
      const buffer = Buffer.from(await response.arrayBuffer())
      if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
        throw new Error('官方图片内容为空或过大')
      }
      const mime = /^image\/[a-z0-9.+-]+/i.exec(type)?.[0] ?? 'image/jpeg'
      return { buffer, mime }
    } finally {
      clearTimeout(timer)
    }
  }
}

function sendJson(response, status, body) {
  const payload = Buffer.from(JSON.stringify(body), 'utf8')
  response.writeHead(status, {
    'cache-control': 'no-store',
    'content-type': 'application/json; charset=utf-8',
    'content-length': payload.length,
    'x-content-type-options': 'nosniff',
  })
  response.end(payload)
}

function sendText(response, status, text, extraHeaders = {}) {
  const payload = Buffer.from(text, 'utf8')
  response.writeHead(status, {
    'content-type': 'text/plain; charset=utf-8',
    'content-length': payload.length,
    'cache-control': 'no-store',
    ...extraHeaders,
  })
  response.end(payload)
}

function methodAllowed(request, response, allowed) {
  if (allowed.includes(request.method ?? 'GET')) return true
  response.writeHead(405, { allow: allowed.join(', ') })
  response.end()
  return false
}

function sanitizeFilename(name) {
  const cleaned = String(name ?? '')
    .replace(/[\u0000-\u001f\u007f<>:"/\\|?*]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
  return cleaned || 'hok-wallpaper'
}

function downloadHeader(name, mime) {
  const extension = /png/i.test(mime ?? '') ? 'png' : /webp/i.test(mime ?? '') ? 'webp' : 'jpg'
  const full = `${sanitizeFilename(name)}.${extension}`
  const fallback = full.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_')
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(full)}`
}

function requestUrl(request) {
  try {
    return new URL(request.url ?? '/', 'http://localhost')
  } catch {
    return new URL('http://localhost/')
  }
}

async function handleCatalog(request, response, store) {
  if (!methodAllowed(request, response, ['GET', 'HEAD'])) return
  try {
    Promise.resolve(store.ensureFresh()).catch(() => {})
  } catch {
    // ensureFresh never throws synchronously, but a background refresh failure
    // must not turn a cached catalog request into a 500.
  }
  const payload = Buffer.from(JSON.stringify(store.publicCatalog()), 'utf8')
  response.writeHead(200, {
    'cache-control': 'no-store',
    'content-type': 'application/json; charset=utf-8',
    'content-length': payload.length,
    'x-content-type-options': 'nosniff',
  })
  response.end(request.method === 'HEAD' ? undefined : payload)
}

async function handleImage(request, response, store) {
  if (!methodAllowed(request, response, ['GET', 'HEAD'])) return
  const url = requestUrl(request)
  const key = url.searchParams.get('key') ?? ''
  const variant = (url.searchParams.get('variant') ?? 'a').toLowerCase()
  if (!key || !IMAGE_VARIANTS.has(variant)) {
    sendText(response, 400, '壁纸参数无效')
    return
  }
  const entry = store.imageIndex.get(key)
  if (!entry) {
    sendText(response, 404, '壁纸不存在')
    return
  }
  try {
    const image = await store.getImage(key, variant)
    if (!image) {
      sendText(response, 404, '该壁纸没有这个尺寸')
      return
    }
    const headers = {
      'cache-control': 'public, max-age=86400, stale-while-revalidate=604800',
      'content-type': image.mime,
      'content-length': image.buffer.length,
      'x-content-type-options': 'nosniff',
    }
    if (url.searchParams.get('download') === '1') {
      headers['content-disposition'] = downloadHeader(entry.label, image.mime)
    }
    response.writeHead(200, headers)
    response.end(request.method === 'HEAD' ? undefined : image.buffer)
  } catch (error) {
    sendText(response, 502, `官方图片载入失败：${error instanceof Error ? error.message : String(error)}`)
  }
}

async function handleUpdate(request, response, store) {
  if (!methodAllowed(request, response, ['POST'])) return
  const contentType = String(request.headers['content-type'] ?? '')
  if (!/^application\/json\b/i.test(contentType)) {
    sendText(response, 415, '请求格式必须为 application/json')
    request.resume()
    return
  }
  request.resume()
  try {
    const summary = await store.refresh()
    sendJson(response, 200, {
      ok: true,
      summary,
      catalog: store.publicCatalog(),
    })
  } catch (error) {
    sendJson(response, 502, {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
      lastError: store.lastError,
      catalog: store.publicCatalog(),
    })
  }
}

async function handleStatus(request, response, store) {
  if (!methodAllowed(request, response, ['GET', 'HEAD'])) return
  const meta = store.publicCatalog().meta
  const payload = Buffer.from(
    JSON.stringify({
      builtAt: meta.builtAt,
      checkedAt: meta.checkedAt,
      heroCount: meta.heroCount,
      skinCount: meta.skinCount,
      newestRelease: meta.newestRelease,
      syncing: meta.syncing,
      stale: meta.stale,
      lastError: meta.lastError,
      lastSyncedAt: meta.lastSyncedAt,
      catalogOrigin: meta.catalogOrigin,
    }),
    'utf8',
  )
  response.writeHead(200, {
    'cache-control': 'no-store',
    'content-type': 'application/json; charset=utf-8',
    'content-length': payload.length,
    'x-content-type-options': 'nosniff',
  })
  response.end(request.method === 'HEAD' ? undefined : payload)
}

function registerRoutes(hostCtx, store) {
  const dispose = [
    hostCtx.webServer.register({
      kind: 'exact',
      path: `${ROUTE_PREFIX}/catalog`,
      handler: (request, response) => handleCatalog(request, response, store),
    }),
    hostCtx.webServer.register({
      kind: 'exact',
      path: `${ROUTE_PREFIX}/image`,
      handler: (request, response) => handleImage(request, response, store),
    }),
    hostCtx.webServer.register({
      kind: 'exact',
      path: `${ROUTE_PREFIX}/update`,
      handler: (request, response) => handleUpdate(request, response, store),
    }),
    hostCtx.webServer.register({
      kind: 'exact',
      path: `${ROUTE_PREFIX}/status`,
      handler: (request, response) => handleStatus(request, response, store),
    }),
  ]
  return () => {
    for (const off of dispose.reverse()) {
      try {
        off?.()
      } catch {
        // The route owner may already be gone during teardown.
      }
    }
  }
}

export function apply(ctx) {
  const store = new CatalogStore()

  ctx.inject(['webServer'], (hostCtx) => {
    hostCtx.effect(() => registerRoutes(hostCtx, store), 'hok-wallpapers: catalog, image and update routes')
  })

  // Refresh a stale catalog shortly after startup and then periodically. The
  // actual threshold is six hours; checking every thirty minutes lets a session
  // that stays open for days pick up new heroes without a restart.
  ctx.effect(() => {
    const tick = () => {
      try {
        Promise.resolve(store.ensureFresh()).catch(() => {})
      } catch {
        // Background refresh failures remain available through meta.lastError.
      }
    }
    const first = setTimeout(tick, 1500)
    const timer = setInterval(tick, AUTO_CHECK_INTERVAL_MS)
    if (typeof first.unref === 'function') first.unref()
    if (typeof timer.unref === 'function') timer.unref()
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, 'hok-wallpapers: periodic official catalog check')
}

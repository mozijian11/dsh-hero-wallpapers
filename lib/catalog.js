/**
 * Catalog builder for the Honor of Kings hero wallpaper plugin.
 *
 * Two official public files drive the catalog:
 *   - heroskinlist.json: every hero base illustration and skin illustration
 *     (4K A1 art, panoramic B1 art and square E1 thumbnails).
 *   - herolist.json: current hero classes and titles, used to enrich the
 *     primary catalog and to fill gaps when the skin database lags behind.
 *
 * The skin database uses obfuscated field names whose numeric suffixes can
 * change between releases. Fields are therefore read by their semantic prefix
 * and images are additionally recognized by their CDN path marker.
 */

export const HERO_LIST_URL = 'https://pvp.qq.com/web201605/js/herolist.json'
export const HERO_SKIN_LIST_URL = 'https://pvp.qq.com/zlkdatasys/heroskinlist.json'
export const OFFICIAL_SITE_URL = 'https://pvp.qq.com/web201605/wallpaper.shtml'

const SOURCE_HEADERS = {
  accept: '*/*',
  'accept-language': 'zh-CN,zh;q=0.9,en;q=0.6',
  referer: 'https://pvp.qq.com/web201605/herolist.shtml',
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
}

const ALLOWED_IMAGE_HOSTS = ['myqcloud.com', 'gtimg.cn', 'qpic.cn', 'qq.com']

const HERO_TYPE_CLASS = {
  1: 'fighter',
  2: 'mage',
  3: 'tank',
  4: 'assassin',
  5: 'marksman',
  6: 'support',
}

const IMAGE_PREFIX = { A1: 'fmlb', B1: 'fmb1lb', E1: 'yxtxlb' }
const IMAGE_MARKER = {
  A1: 'custom_wzry_A1/',
  B1: 'custom_wzry_B1/',
  E1: 'custom_wzry_E1/',
}

export function cleanName(value) {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function matchKey(value) {
  return cleanName(value).replace(/\s+/g, '')
}

export function field(entry, prefix) {
  if (!entry || typeof entry !== 'object') return ''
  for (const [key, value] of Object.entries(entry)) {
    if (key === prefix || key.startsWith(`${prefix}_`)) {
      if (value === undefined || value === null) return ''
      return String(value)
    }
  }
  return ''
}

export function normalizeDate(value) {
  let text = String(value ?? '').trim()
  if (/^\d{8}$/.test(text)) text = `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`
  const match = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
  if (!match) return ''
  const padded = `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`
  return Number.isNaN(Date.parse(`${padded}T00:00:00Z`)) ? '' : padded
}

export function normalizeImageUrl(value) {
  let text = String(value ?? '').trim()
  if (!text) return ''
  if (text.startsWith('//')) text = `https:${text}`
  if (text.startsWith('http://')) text = `https://${text.slice('http://'.length)}`
  let parsed
  try {
    parsed = new URL(text)
  } catch {
    return ''
  }
  if (parsed.protocol !== 'https:') return ''
  const host = parsed.hostname.toLowerCase()
  const allowed = ALLOWED_IMAGE_HOSTS.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))
  return allowed ? parsed.toString() : ''
}

export function normalizePageUrl(value) {
  let text = String(value ?? '').trim()
  if (!text) return ''
  if (text.startsWith('//')) text = `https:${text}`
  if (text.startsWith('http://')) text = `https://${text.slice('http://'.length)}`
  try {
    const parsed = new URL(text)
    if (parsed.protocol !== 'https:') return ''
    if (parsed.hostname !== 'pvp.qq.com') return ''
    return parsed.toString()
  } catch {
    return ''
  }
}

function extractImage(entry, variant) {
  const preferred = normalizeImageUrl(field(entry, IMAGE_PREFIX[variant]))
  if (preferred) return preferred
  const marker = IMAGE_MARKER[variant]
  for (const value of Object.values(entry)) {
    if (typeof value !== 'string' || !value.includes(marker)) continue
    const url = normalizeImageUrl(value)
    if (url) return url
  }
  return ''
}

function firstSkinName(raw) {
  const first = String(raw ?? '').split('|')[0] ?? ''
  return cleanName(first.split('&')[0] ?? '')
}

function isHeroEntry(entry) {
  if (field(entry, 'pfidlb')) return false
  return Boolean(field(entry, 'yxpymc') || field(entry, 'fllb') || field(entry, 'yxid'))
}

/** Extract base hero entries and individual skin entries from heroskinlist.json. */
export function parseHeroSkinData(data) {
  const bases = []
  const skins = []
  if (!data || typeof data !== 'object') return { bases, skins }
  const seen = new Set()
  for (const value of Object.values(data)) {
    if (!Array.isArray(value)) continue
    for (const entry of value) {
      if (!entry || typeof entry !== 'object' || seen.has(entry)) continue
      seen.add(entry)
      const heroName = cleanName(field(entry, 'yxmclb'))
      if (!heroName) continue
      const images = {
        a: extractImage(entry, 'A1'),
        b: extractImage(entry, 'B1'),
        e: extractImage(entry, 'E1'),
      }
      if (isHeroEntry(entry)) {
        bases.push({
          id: field(entry, 'yxid').trim(),
          name: heroName,
          pinyin: cleanName(field(entry, 'yxpymc')),
          lane: cleanName(field(entry, 'fllb')),
          releaseDate: normalizeDate(field(entry, 'sxsjlb')),
          quote: cleanName(field(entry, 'yjhjsl')),
          skinsRaw: field(entry, 'pfmclb'),
          images,
        })
        continue
      }
      const skinName = cleanName(field(entry, 'pfmclb'))
      if (!skinName || !images.a) continue
      skins.push({
        heroName,
        name: skinName,
        officialId: field(entry, 'pfidlb').trim(),
        quality: cleanName(field(entry, 'pfpzlb')),
        releaseDate: normalizeDate(field(entry, 'sxsjlb')),
        quote: cleanName(field(entry, 'yjhjsl')),
        pageUrl: normalizePageUrl(field(entry, 'pcljlb')),
        images,
      })
    }
  }
  return { bases, skins }
}

/** Parse herolist.json into a compact enrichment table. */
export function parseHeroListData(data) {
  if (!Array.isArray(data)) return []
  const heroes = []
  for (const entry of data) {
    if (!entry || typeof entry !== 'object') continue
    const name = cleanName(entry.cname)
    if (!name) continue
    const skinNames = typeof entry.skin_name === 'string'
      ? entry.skin_name.split('|').map(cleanName).filter(Boolean)
      : []
    heroes.push({
      id: String(entry.ename ?? '').trim(),
      name,
      pinyin: cleanName(entry.id_name),
      title: cleanName(entry.title),
      heroType: Number(entry.hero_type) || 0,
      skinNames,
    })
  }
  return heroes
}

function classFromLane(lane) {
  const lanes = String(lane ?? '').split('/').map((part) => part.trim())
  if (lanes.some((part) => part.includes('发育路'))) return 'marksman'
  if (lanes.some((part) => part.includes('中路'))) return 'mage'
  if (lanes.some((part) => part.includes('游走') || part.includes('辅助'))) return 'support'
  if (lanes.some((part) => part.includes('打野'))) return 'assassin'
  if (lanes.some((part) => part.includes('对抗路'))) return 'fighter'
  return 'other'
}

function classKeyFor(heroType, lane) {
  const byType = HERO_TYPE_CLASS[heroType]
  return byType ?? classFromLane(lane)
}

function bigskinUrl(heroId, index) {
  if (!heroId) return ''
  return `https://game.gtimg.cn/images/yxzj/img201606/skin/hero-info/${heroId}/${heroId}-bigskin-${index}.jpg`
}

function heroAvatarUrl(heroId) {
  if (!heroId) return ''
  return `https://game.gtimg.cn/images/yxzj/img201606/heroimg/${heroId}/${heroId}.jpg`
}

function dateValue(date) {
  if (!date) return 0
  const value = Date.parse(`${date}T00:00:00Z`)
  return Number.isNaN(value) ? 0 : value
}

function stableHash(value) {
  let hash = 2166136261
  const text = String(value ?? '')
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

function sortSkins(skins) {
  return [...skins].sort((left, right) => {
    if (left.isBase !== right.isBase) return left.isBase ? -1 : 1
    const byDate = dateValue(right.releaseDate) - dateValue(left.releaseDate)
    if (byDate !== 0) return byDate
    return left.name.localeCompare(right.name, 'zh-Hans-CN')
  })
}

function latestDateOf(skins, fallback) {
  let latest = fallback || ''
  for (const skin of skins) {
    if (dateValue(skin.releaseDate) > dateValue(latest)) latest = skin.releaseDate
  }
  return latest
}

/**
 * Merge the two official sources into a client-ready catalog.
 * Throws only when the primary skin database contains no usable entries.
 */
export function buildCatalog({ skinData, heroListData = [], now = Date.now() }) {
  const { bases, skins } = parseHeroSkinData(skinData)
  const heroList = parseHeroListData(heroListData)
  if (bases.length === 0 && skins.length === 0) {
    throw new Error('官方皮肤资料库为空，已保留现有壁纸目录')
  }

  const heroListByName = new Map(heroList.map((hero) => [matchKey(hero.name), hero]))
  const baseNameKeys = new Set(bases.map((base) => matchKey(base.name)))
  // The official file occasionally swaps the hero-name and skin-name columns
  // for a single record. Swap those back so they do not become phantom heroes.
  const normalizedSkins = skins.map((skin) => {
    if (!baseNameKeys.has(matchKey(skin.heroName)) && baseNameKeys.has(matchKey(skin.name))) {
      return { ...skin, heroName: skin.name, name: skin.heroName }
    }
    return skin
  })
  const usedHeroIds = new Set()
  const usedSkinKeys = new Set()
  const skinsByHeroName = new Map()
  for (const skin of normalizedSkins) {
    const key = matchKey(skin.heroName)
    if (!skinsByHeroName.has(key)) skinsByHeroName.set(key, [])
    skinsByHeroName.get(key).push(skin)
  }

  const makeUniqueKey = (baseKey) => {
    let key = baseKey
    let suffix = 1
    while (usedSkinKeys.has(key)) {
      suffix += 1
      key = `${baseKey}-${suffix}`
    }
    usedSkinKeys.add(key)
    return key
  }

  const makeSkin = (heroId, skin, options = {}) => {
    const isBase = options.isBase === true
    // Official ids are stable across releases. If one is ever missing, derive a
    // stable key from the skin name instead of its position in the sorted list,
    // so adding a skin cannot renumber the saved selection of another skin.
    const stablePart = skin.officialId || `f${stableHash(skin.name)}`
    const key = makeUniqueKey(options.key ?? `${heroId}-${stablePart}`)
    return {
      key,
      name: skin.name,
      isBase,
      quality: isBase ? '' : skin.quality || '',
      releaseDate: skin.releaseDate || '',
      quote: skin.quote || '',
      pageUrl: skin.pageUrl || '',
      a: skin.images.a || '',
      b: skin.images.b || '',
      e: skin.images.e || '',
    }
  }

  const heroes = []
  for (const base of bases) {
    const listHero = heroListByName.get(matchKey(base.name)) ?? null
    let id = base.id || listHero?.id || ''
    if (!id) id = `h${heroes.length + 1}`
    while (usedHeroIds.has(id)) id = `${id}x`
    usedHeroIds.add(id)

    const heroSkins = []
    const seenNames = new Set()
    const baseName = firstSkinName(base.skinsRaw) || listHero?.title || base.name
    if (base.images.a) {
      seenNames.add(matchKey(baseName))
      heroSkins.push(
        makeSkin(
          id,
          {
            name: baseName,
            quality: '',
            releaseDate: base.releaseDate,
            quote: base.quote,
            images: base.images,
          },
          { isBase: true, key: `${id}-base` },
        ),
      )
    }

    const groupKey = matchKey(base.name)
    const candidates = [...(skinsByHeroName.get(groupKey) ?? [])]
    candidates.sort((left, right) => {
      const byDate = dateValue(right.releaseDate) - dateValue(left.releaseDate)
      if (byDate !== 0) return byDate
      return right.officialId.localeCompare(left.officialId)
    })
    candidates.forEach((skin) => {
      // A handful of entries repeat the base skin name; keep the richer explicit
      // entry only when the base illustration is missing, otherwise avoid a
      // duplicate card with the same name.
      if (seenNames.has(matchKey(skin.name))) return
      seenNames.add(matchKey(skin.name))
      heroSkins.push(makeSkin(id, skin))
    })

    skinsByHeroName.delete(groupKey)
    // A hero without any usable illustration has nothing to show; skip it rather
    // than creating a dead end in the hero rail.
    if (heroSkins.length === 0) continue

    const hero = {
      id,
      name: base.name,
      pinyin: base.pinyin,
      classKey: classKeyFor(listHero?.heroType, base.lane),
      lane: base.lane,
      releaseDate: base.releaseDate,
      latestDate: latestDateOf(heroSkins, base.releaseDate),
      skins: sortSkins(heroSkins),
    }
    heroes.push(hero)
  }

  // Any skin whose hero has no base entry in heroskinlist.json (or a hero that
  // only herolist.json knows about) still gets a card, so updates never silently
  // drop a newly released skin.
  for (const [heroKey, remaining] of skinsByHeroName) {
    if (remaining.length === 0) continue
    const heroName = remaining[0].heroName
    const listHero = heroListByName.get(heroKey) ?? null
    let id = listHero?.id || `h${heroes.length + 1}`
    while (usedHeroIds.has(id)) id = `${id}x`
    usedHeroIds.add(id)
    const heroSkins = []
    remaining
      .sort((left, right) => dateValue(right.releaseDate) - dateValue(left.releaseDate))
      .forEach((skin) => {
        heroSkins.push(makeSkin(id, skin))
      })
    heroes.push({
      id,
      name: heroName,
      pinyin: listHero?.pinyin || '',
      classKey: classKeyFor(listHero?.heroType, ''),
      lane: '',
      releaseDate: latestDateOf(heroSkins, ''),
      latestDate: latestDateOf(heroSkins, ''),
      skins: sortSkins(heroSkins),
    })
  }

  // herolist.json may know a very new hero before the skin database does. Add
  // its base card with the official bigskin URL; if that URL is unavailable the
  // UI shows a recoverable image error instead of losing the hero entirely.
  const knownNames = new Set(heroes.map((hero) => matchKey(hero.name)))
  for (const listHero of heroList) {
    const key = matchKey(listHero.name)
    if (knownNames.has(key)) continue
    knownNames.add(key)
    let id = listHero.id || `h${heroes.length + 1}`
    while (usedHeroIds.has(id)) id = `${id}x`
    usedHeroIds.add(id)
    const baseName = listHero.title || listHero.skinNames[0] || listHero.name
    const a = normalizeImageUrl(bigskinUrl(id, 1))
    const e = normalizeImageUrl(heroAvatarUrl(id))
    const baseSkin = a
      ? makeSkin(
          id,
          { name: baseName, quality: '', releaseDate: '', quote: '', images: { a, b: '', e } },
          { isBase: true, key: `${id}-base` },
        )
      : null
    const heroSkins = baseSkin ? [baseSkin] : []
    const existingNames = new Set(heroSkins.map((skin) => matchKey(skin.name)))
    listHero.skinNames.forEach((skinName, index) => {
      if (existingNames.has(matchKey(skinName))) return
      const image = normalizeImageUrl(bigskinUrl(id, index + 1))
      if (!image) return
      heroSkins.push(
        makeSkin(id, { name: skinName, quality: '', releaseDate: '', quote: '', images: { a: image, b: '', e } }),
      )
    })
    if (heroSkins.length === 0) continue
    heroes.push({
      id,
      name: listHero.name,
      pinyin: listHero.pinyin || '',
      classKey: classKeyFor(listHero.heroType, ''),
      lane: '',
      releaseDate: '',
      latestDate: latestDateOf(heroSkins, ''),
      skins: sortSkins(heroSkins),
    })
  }

  heroes.sort((left, right) => {
    const byLatest = dateValue(right.latestDate) - dateValue(left.latestDate)
    if (byLatest !== 0) return byLatest
    return left.name.localeCompare(right.name, 'zh-Hans-CN')
  })

  const builtAt = new Date(now).toISOString()
  const newestRelease = heroes.reduce((latest, hero) => (dateValue(hero.latestDate) > dateValue(latest) ? hero.latestDate : latest), '')
  const skinCount = heroes.reduce((total, hero) => total + hero.skins.length, 0)

  return {
    schema: 1,
    meta: {
      schema: 1,
      builtAt,
      checkedAt: builtAt,
      heroCount: heroes.length,
      skinCount,
      newestRelease,
      provider: 'official',
      sources: [HERO_SKIN_LIST_URL, HERO_LIST_URL],
      officialSite: OFFICIAL_SITE_URL,
    },
    heroes,
  }
}

/** True when a stored catalog has the minimum shape needed by the UI. */
export function isCatalog(value) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      value.schema === 1 &&
      Array.isArray(value.heroes) &&
      value.heroes.length > 0 &&
      value.heroes.every(
        (hero) =>
          hero &&
          typeof hero.id === 'string' &&
          typeof hero.name === 'string' &&
          Array.isArray(hero.skins) &&
          hero.skins.length > 0 &&
          hero.skins.every((skin) => skin && typeof skin.key === 'string' && typeof skin.name === 'string'),
      ),
  )
}

/** Add freshly discovered heroes and skins to a stored catalog. */
export function diffCatalogs(previous, next) {
  const previousHeroes = new Set((previous?.heroes ?? []).map((hero) => hero.id))
  const previousSkins = new Set()
  for (const hero of previous?.heroes ?? []) {
    for (const skin of hero.skins ?? []) previousSkins.add(skin.key)
  }
  const addedHeroes = []
  const addedSkins = []
  for (const hero of next.heroes) {
    if (!previousHeroes.has(hero.id)) addedHeroes.push(hero.name)
    for (const skin of hero.skins) {
      if (!previousSkins.has(skin.key)) addedSkins.push({ hero: hero.name, name: skin.name })
    }
  }
  const nextHeroes = new Set(next.heroes.map((hero) => hero.id))
  const nextSkins = new Set()
  for (const hero of next.heroes) for (const skin of hero.skins) nextSkins.add(skin.key)
  const removedHeroes = (previous?.heroes ?? []).filter((hero) => !nextHeroes.has(hero.id)).length
  let removedSkins = 0
  for (const skin of previousSkins) if (!nextSkins.has(skin)) removedSkins += 1

  return {
    changed: addedHeroes.length > 0 || addedSkins.length > 0 || removedHeroes > 0 || removedSkins > 0,
    addedHeroes,
    addedSkins,
    removedHeroes,
    removedSkins,
    totals: { heroes: next.meta.heroCount, skins: next.meta.skinCount },
    newestRelease: next.meta.newestRelease,
    checkedAt: next.meta.checkedAt,
  }
}

async function fetchJson(url, fetchImpl, timeoutMs = 25000) {
  let lastError
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetchImpl(url, {
        headers: SOURCE_HEADERS,
        signal: controller.signal,
        cache: 'no-store',
      })
      if (!response.ok) throw new Error(`${url} 返回 HTTP ${response.status}`)
      const text = (await response.text()).replace(/^\uFEFF/, '')
      return JSON.parse(text)
    } catch (error) {
      lastError = error
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 350))
    } finally {
      clearTimeout(timer)
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError))
}

/** Fetch both official files and build a fresh catalog. */
export async function fetchOfficialCatalog({ fetchImpl = fetch, now = Date.now() } = {}) {
  const [skinResult, heroResult] = await Promise.allSettled([
    fetchJson(HERO_SKIN_LIST_URL, fetchImpl),
    fetchJson(HERO_LIST_URL, fetchImpl),
  ])
  if (skinResult.status !== 'fulfilled') {
    const reason = skinResult.reason
    throw reason instanceof Error ? reason : new Error(String(reason))
  }
  const heroListData = heroResult.status === 'fulfilled' ? heroResult.value : []
  const catalog = buildCatalog({ skinData: skinResult.value, heroListData, now })
  catalog.meta.heroListSynced = heroResult.status === 'fulfilled'
  return catalog
}

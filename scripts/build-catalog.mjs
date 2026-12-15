#!/usr/bin/env node
/**
 * Refresh the bundled catalog snapshot.
 *
 * Run with a Node runtime that can reach pvp.qq.com:
 *   node scripts/build-catalog.mjs
 * The plugin refreshes the same data at runtime; this script only updates the
 * fallback snapshot shipped with the package.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchOfficialCatalog } from '../lib/catalog.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const output = path.join(root, 'data', 'catalog.json')

const catalog = await fetchOfficialCatalog()
fs.mkdirSync(path.dirname(output), { recursive: true })
fs.writeFileSync(output, `${JSON.stringify(catalog)}\n`, 'utf8')

console.log(
  `Built catalog: ${catalog.meta.heroCount} heroes, ${catalog.meta.skinCount} skins, newest ${catalog.meta.newestRelease}`,
)
console.log(`Wrote ${path.relative(root, output)} (${fs.statSync(output).size} bytes)`)

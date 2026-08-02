import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const projectRoot = resolve(import.meta.dirname, '..')
const workerPath = resolve(projectRoot, 'dist', 'server', 'index.js')
const workerConfigPath = resolve(projectRoot, 'dist', 'server', 'wrangler.json')
const clientIndexPath = resolve(projectRoot, 'dist', 'client', 'index.html')
const sourceHostingPath = resolve(projectRoot, '.openai', 'hosting.json')
const builtHostingPath = resolve(projectRoot, 'dist', '.openai', 'hosting.json')

await Promise.all([
  access(workerPath),
  access(workerConfigPath),
  access(clientIndexPath),
  access(sourceHostingPath),
  access(builtHostingPath),
])

const [sourceHosting, builtHosting, workerConfig, clientIndex] = await Promise.all([
  readFile(sourceHostingPath, 'utf8').then(JSON.parse),
  readFile(builtHostingPath, 'utf8').then(JSON.parse),
  readFile(workerConfigPath, 'utf8').then(JSON.parse),
  readFile(clientIndexPath, 'utf8'),
])

assert.deepEqual(builtHosting, sourceHosting)
assert.equal(typeof builtHosting.project_id, 'string')
assert.ok(builtHosting.project_id.length > 0)
assert.equal(workerConfig.main, 'index.js')
assert.equal(workerConfig.assets?.binding, 'ASSETS')
assert.equal(workerConfig.assets?.directory, '../client')
assert.equal(workerConfig.assets?.not_found_handling, 'single-page-application')

const workerUrl = pathToFileURL(workerPath)
workerUrl.searchParams.set('validation', `${process.pid}-${Date.now()}`)
const { default: worker } = await import(workerUrl.href)
assert.equal(typeof worker?.fetch, 'function')

let delegatedUrl = ''
const response = await worker.fetch(
  new Request('https://example.invalid/'),
  {
    ASSETS: {
      fetch(request) {
        delegatedUrl = request.url
        return new Response('asset-ok', { status: 200 })
      },
    },
  },
)

assert.equal(response.status, 200)
assert.equal(await response.text(), 'asset-ok')
assert.equal(delegatedUrl, 'https://example.invalid/')

const assetReferences = Array.from(
  clientIndex.matchAll(/(?:src|href)=["']([^"']+)["']/g),
  ([, reference]) => reference,
).filter((reference) => reference.startsWith('/assets/'))

assert.ok(assetReferences.length > 0)
await Promise.all(
  assetReferences.map((reference) =>
    access(resolve(projectRoot, 'dist', 'client', reference.slice(1))),
  ),
)

console.log(
  `Sites artifact validated: worker, manifest, index and ${assetReferences.length} referenced assets.`,
)

import { defineConfig, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

// Dev-only testing aid: when the dev server is started with CAVEKIT_ASSETS pointing at your own
// exported Assets folder, the page opened with ?devassets reads the game files from there instead
// of asking you to pick the folder. Nothing is copied into the project and this does not exist in
// a production build; it only serves files from your own disk to your own browser.
function devAssets(): Plugin {
  const root = process.env.CAVEKIT_ASSETS
  let index: Map<string, string> | null = null
  const build = () => {
    const map = new Map<string, string>()
    const walk = (dir: string) => {
      let entries: fs.Dirent[] = []
      try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
      for (const e of entries) {
        const p = path.join(dir, e.name)
        if (e.isDirectory()) walk(p)
        else if (!e.name.endsWith('.meta') && !map.has(e.name)) map.set(e.name, p)
      }
    }
    if (root) walk(root)
    return map
  }
  return {
    name: 'cavekit-dev-assets',
    apply: 'serve',
    configureServer(server) {
      // dev-only: save a posted PNG snapshot of the game into CAVEKIT_SNAPDIR (for automated checks)
      server.middlewares.use('/__devsnap', (req, res) => {
        const dir = process.env.CAVEKIT_SNAPDIR
        if (!dir || req.method !== 'POST') { res.statusCode = 404; res.end(); return }
        const name = (new URL(req.url ?? '/', 'http://x').searchParams.get('name') ?? 'snap').replace(/[^\w.-]/g, '_')
        const chunks: Buffer[] = []
        req.on('data', (d: Buffer) => chunks.push(d))
        req.on('end', () => { fs.writeFileSync(path.join(dir, name + '.png'), Buffer.concat(chunks)); res.end('ok') })
      })
      server.middlewares.use('/__devassets', (req, res) => {
        if (!root) { res.statusCode = 404; res.end('CAVEKIT_ASSETS not set'); return }
        index ??= build()
        const url = new URL(req.url ?? '/', 'http://x')
        if (url.pathname === '/names') {
          const re = new RegExp(url.searchParams.get('re') ?? '^$', 'i')
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify([...index.keys()].filter((n) => re.test(n))))
          return
        }
        const file = index.get(url.searchParams.get('name') ?? '')
        if (!file) { res.statusCode = 404; res.end('not found'); return }
        fs.createReadStream(file).pipe(res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [devAssets()],
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
})

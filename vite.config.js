import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Vercel runs the files in api/ in production. This runs the same files for
// `npm run dev` and `npm run preview`, so messages and logging in also work locally.
function localApi() {
  const answer = async (req, res, api) => {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)

    const request = new Request(new URL(req.originalUrl, `http://${req.headers.host}`), {
      method: req.method,
      headers: req.headers,
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
    })
    const response = api[req.method] ? await api[req.method](request) : new Response(null, { status: 405 })

    res.statusCode = response.status
    for (const [name, value] of response.headers) res.appendHeader(name, value)
    res.end(await response.text())
  }

  const mount = (server, load) => {
    server.middlewares.use((req, res, next) => {
      const name = req.url.match(/^\/api\/([a-z]+)(\?|$)/)?.[1]
      const file = `/api/${name}.js`
      if (!name || !existsSync(`.${file}`)) return next()
      load(file).then((api) => answer(req, res, api)).catch(next)
    })
  }

  return {
    name: 'local-api',
    configureServer: (server) => mount(server, (file) => server.ssrLoadModule(file)),
    configurePreviewServer: (server) => mount(server, (file) => import(pathToFileURL(`.${file}`))),
  }
}

// https://vite.dev/config/
export default defineConfig(({ command, mode, isPreview }) => {
  // Only the local server needs the secrets from .env. A build never uses them.
  if (command === 'serve' || isPreview) {
    const env = loadEnv(mode, process.cwd(), '')
    for (const name of ['DATABASE_URL', 'INBOX_PASSWORD']) {
      if (env[name]) process.env[name] ??= env[name]
    }
  }

  return {
    plugins: [react(), localApi()],
    build: {
      // Keep every asset a real file: the security rules in vercel.json block data: URLs
      assetsInlineLimit: 0,
      // Two pages: the links at / and the inbox at /messages
      rollupOptions: { input: ['index.html', 'messages.html'] },
    },
  }
})

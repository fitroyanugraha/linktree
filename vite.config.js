import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Vercel runs api/message.js in production. This runs the same file for
// `npm run dev` and `npm run preview`, so the message form also works locally.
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

    res.writeHead(response.status, Object.fromEntries(response.headers))
    res.end(await response.text())
  }

  const mount = (server, load) => {
    server.middlewares.use('/api/message', (req, res, next) => {
      load().then((api) => answer(req, res, api)).catch(next)
    })
  }

  return {
    name: 'local-api',
    configureServer: (server) => mount(server, () => server.ssrLoadModule('/api/message.js')),
    configurePreviewServer: (server) => mount(server, () => import('./api/message.js')),
  }
}

// https://vite.dev/config/
export default defineConfig(({ command, mode, isPreview }) => {
  // Only the local server needs the secrets from .env. A build never uses them.
  if (command === 'serve' || isPreview) {
    const env = loadEnv(mode, process.cwd(), '')
    // The VITE_ names are the old ones, see api/message.js
    for (const name of ['SHEETDB_URL', 'SHEETDB_TOKEN', 'VITE_API_URL', 'VITE_BEARER_TOKEN']) {
      if (env[name]) process.env[name] ??= env[name]
    }
  }

  return {
    plugins: [react(), localApi()],
    // Keep every asset a real file: the security rules in vercel.json block data: URLs
    build: { assetsInlineLimit: 0 },
  }
})

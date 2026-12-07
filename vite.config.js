import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROUTES, validateDestination, redirectPage, unavailablePage, notFoundPage } from './scripts/redirects.mjs'

// Emits /meesho, /flipkart, /amazon (and 404.html) from config/marketplaces.json.
function marketplaceRedirects() {
  const portal = JSON.parse(readFileSync('config/order-portal.json', 'utf8'))
  if (process.env.MAHIKA_LOCAL_API) portal.apiBaseUrl = process.env.MAHIKA_LOCAL_API // local testing only; the committed config is not touched
  const runtimeFor = (route) => ({ apiBaseUrl: portal.apiBaseUrl ?? '', companyCode: portal.companyCode ?? '', route })
  const load = () => JSON.parse(readFileSync('config/marketplaces.json', 'utf8')).marketplaces ?? {}
  return {
    name: 'mahika-marketplace-redirects',
    generateBundle() {
      const cfg = load()
      for (const name of ROUTES) {
        const entry = cfg[name]
        const url = entry?.enabled ? validateDestination(entry.url) : null
        if (entry?.enabled && !url) this.warn(`/${name}: destination is not an allowed HTTPS marketplace URL; serving "coming soon" page`)
        this.emitFile({ type: 'asset', fileName: `${name}/index.html`, source: url ? redirectPage(url, runtimeFor(name)) : unavailablePage(name[0].toUpperCase() + name.slice(1), runtimeFor(name)) })
      }
      this.emitFile({ type: 'asset', fileName: '404.html', source: notFoundPage() })
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = ROUTES.find((r) => req.url === `/${r}` || req.url === `/${r}/`)
        if (!name) return next()
        const entry = load()[name]
        const url = entry?.enabled ? validateDestination(entry.url) : null
        res.setHeader('Content-Type', 'text/html')
        res.end(url ? redirectPage(url, runtimeFor(name)) : unavailablePage(name, runtimeFor(name)))
      })
    },
  }
}

// /view-order and /share/<code>: two extra pages with their own entry file. In `npm run dev` the address is mapped to the page the way IIS does it
// in public/web.config (every /share/... is the one share page; the code is read from the address).
function orderPortalRoutes() {
  return {
    name: 'mahika-order-portal-routes',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query = ''] = (req.url ?? '').split('?')
        const to = /^\/view-order\/?$/.test(path) ? '/view-order/index.html' : /^\/share\/[^/]+/.test(path) ? '/share/index.html' : null
        if (to) req.url = query ? `${to}?${query}` : to
        next()
      })
    },
  }
}


const portalConfig = JSON.parse(readFileSync('config/order-portal.json', 'utf8'))
if (process.env.MAHIKA_LOCAL_API) portalConfig.apiBaseUrl = process.env.MAHIKA_LOCAL_API

export default defineConfig({
  plugins: [react(), marketplaceRedirects(), orderPortalRoutes()],
  define: { __PORTAL_CONFIG__: JSON.stringify({ apiBaseUrl: portalConfig.apiBaseUrl ?? '', companyCode: portalConfig.companyCode ?? '' }) },
  build: {
    rollupOptions: {
      input: { main: resolve('index.html'), viewOrder: resolve('view-order/index.html'), share: resolve('share/index.html') },
    },
  },
})

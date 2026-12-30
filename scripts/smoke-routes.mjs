// Server-renders every route for both panels in several languages to catch runtime errors.
//   node scripts/smoke-routes.mjs
import { createServer } from 'vite'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..').replace(/\\/g, '/')
const store = {}
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) }, removeItem: (k) => { delete store[k] } }
globalThis.window = { location: { origin: 'http://localhost:5173' }, addEventListener() {}, removeEventListener() {} }
globalThis.document = { documentElement: {}, addEventListener() {}, removeEventListener() {} }

const server = await createServer({
  root, appType: 'custom', logLevel: 'error', server: { middlewareMode: true },
  ssr: { noExternal: ['react-router-dom', 'react-router'] },
  resolve: { alias: [
    { find: /^react-router-dom$/, replacement: root + '/node_modules/react-router-dom/dist/index.mjs' },
    { find: /^react-router$/, replacement: root + '/node_modules/react-router/dist/development/index.mjs' },
  ] },
})
const React = await import('react')
const { renderToString } = await import('react-dom/server')
const { MemoryRouter } = await server.ssrLoadModule('react-router-dom')
const { I18nProvider } = await server.ssrLoadModule('/src/i18n/index.jsx')
const { StoreProvider } = await server.ssrLoadModule('/src/store/Store.jsx')
const App = (await server.ssrLoadModule('/src/App.jsx')).default
const { buildSeed } = await server.ssrLoadModule('/src/data/seed.js')
const db = buildSeed()

const done = (labId) => { const b = db.bookings.find((x) => x.labId === labId && x.items.some((i) => i.status === 'completed')); return `${b.id}/${b.items.find((i) => i.status === 'completed').id}` }
const req = db.requests.find((r) => r.fromLabId === 'lab-p1' && r.status === 'pending') || db.requests.find((r) => r.fromLabId === 'lab-p1')
const routes = {
  u1: ['/', '/analytics', '/customers', '/customers/c1', '/customers/c5', '/bookings', '/bookings/new', '/bookings/BK-1001', '/bookings/BK-1009', '/tests', '/tests/t1', '/reports', `/report/${done('lab-main')}`, '/requests', `/requests/${req.id}`, '/labs', '/labs/lab-p1', '/staff', '/billing', '/invoice/BK-1001', '/marketing', '/marketing/cmp1', '/marketing/cmp3', '/settings'],
  u4: ['/', '/analytics', '/customers', '/customers/c5', '/bookings', '/bookings/new?customer=c5', '/bookings/BK-1006', '/tests', '/tests/t7', '/tests/p1t1', '/reports', `/report/${done('lab-p1')}`, '/requests', `/requests/${req.id}`, '/billing', '/invoice/BK-1006', '/marketing', '/marketing/cmp4', '/settings'],
}
let fails = 0, count = 0
for (const lang of process.argv.slice(2).length ? process.argv.slice(2) : ['en', 'ar', 'hi']) {
  store['labcrm-prefs-v1'] = JSON.stringify({ lang, currency: lang === 'ar' ? 'SDG' : 'INR' })
  for (const [uid, list] of Object.entries(routes)) {
    store['labcrm-auth-v1'] = uid
    for (const r of list) {
      count++
      try {
        const html = renderToString(React.createElement(MemoryRouter, { initialEntries: [r] }, React.createElement(I18nProvider, null, React.createElement(StoreProvider, null, React.createElement(App)))))
        if (/not found|not available/i.test(html)) { fails++; console.log(`WARN ${lang} ${uid} ${r}: not found`) }
      } catch (e) { fails++; console.log(`FAIL ${lang} ${uid} ${r}: ${e.stack.split('\n').slice(0, 3).join(' | ')}`) }
    }
  }
}
console.log(`${count} renders, ${fails} failures`)
await server.close()
process.exit(fails ? 1 : 0)

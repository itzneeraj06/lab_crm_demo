// Collect every translation key used in src/ (static t('...') calls + runtime enum values)
// and report which keys each locale file is missing.
//   node scripts/extract-i18n.mjs            -> summary
//   node scripts/extract-i18n.mjs --write    -> also writes scripts/i18n-keys.json
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..')
const src = path.join(root, 'src')
const imp = (p) => import(pathToFileURL(path.join(src, p)).href)

const keys = new Set()
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name)
  if (e.isDirectory()) { if (e.name !== 'locales') walk(p) } else if (/\.(jsx?|mjs)$/.test(e.name)) {
    const s = fs.readFileSync(p, 'utf8')
    for (const m of s.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)) keys.add(m[1].replace(/\\'/g, "'").replace(/\\n/g, '\n'))
    for (const m of s.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) keys.add(m[1].replace(/\\"/g, '"').replace(/\\n/g, '\n'))
  }
})
walk(src)

// Runtime values rendered through t(variable)
const { ITEM_STATUS, REQ_STATUS, PAY_STATUS } = await imp('utils/helpers.js')
const { CAMPAIGN_STATUS, MESSAGE_STATUS } = await imp('utils/campaigns.js')
const { CATEGORIES, SAMPLE_TYPES, CONTAINERS } = await imp('data/tests.js')
const RANGES = ['Last 7 days', 'Last 30 days', 'Last 90 days', 'Last 6 months'].map((label) => ({ label })) // mirrors utils/analytics.js
const dynamic = [
  ...Object.values(ITEM_STATUS), ...Object.values(REQ_STATUS), ...Object.values(PAY_STATUS), ...Object.values(CAMPAIGN_STATUS), ...Object.values(MESSAGE_STATUS),
].map((s) => s.label).concat(
  CATEGORIES, SAMPLE_TYPES, CONTAINERS, RANGES.map((r) => r.label),
  ['Male', 'Female', 'Other'],
  ['Cash', 'UPI', 'Card', 'Net Banking'],
  ['Admin', 'Front Desk', 'Technician', 'Phlebotomist', 'Field Executive', 'Lab Technician'],
  ['Active', 'On Leave', 'Inactive'],
  ['High', 'Low', 'Abnormal'],
  ['At Lab', 'Home Collection'],
  ['Rejected', 'Completed', 'In Progress', '{done}/{total} Ready'],
  ['Request raised', 'Approved & staff assigned', 'Sample collected', 'All results published',
    'Request raised by {name}', 'Approved. Assigned to {name}', 'Re-assigned to {name}', 'Sample collected by {name}'],
  ['day', 'week', 'month'],
  ['Last 12 months', 'Custom range'],
  ['English', 'Arabic', 'Hindi', 'French', 'Spanish', 'Chinese', 'Portuguese'],
  ['Invalid email or password', 'This user account is disabled', 'This lab account is inactive. Please contact the main lab.'],
  ['Main Lab (Super Admin)', 'Partner Lab'],
  ['Only JPG or PNG images are supported', 'Image must be 5 MB or smaller', 'This image could not be read'],
)
dynamic.forEach((k) => keys.add(k))

const list = [...keys].sort((a, b) => a.localeCompare(b))
console.log(`${list.length} keys`)
for (const code of ['ar', 'hi', 'fr', 'es', 'zh', 'pt']) {
  const dict = (await imp(`i18n/locales/${code}.js`)).default
  const missing = list.filter((k) => !(k in dict))
  const badVars = list.filter((k) => k in dict && (k.match(/\{\w+\}/g) || []).sort().join() !== (dict[k].match(/\{\w+\}/g) || []).sort().join())
  console.log(`${code}: ${list.length - missing.length}/${list.length} translated${missing.length ? `, missing ${missing.length}` : ''}${badVars.length ? `, placeholder mismatch: ${JSON.stringify(badVars)}` : ''}`)
}
if (process.argv.includes('--write')) fs.writeFileSync(path.join(root, 'scripts', 'i18n-keys.json'), JSON.stringify(list, null, 1))

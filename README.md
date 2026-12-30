# Marshall Medical Group (Frontend, mock data)

A CRM for a main diagnostic lab and its partner labs. React + Vite + Tailwind. This is the frontend only and runs on mock data; the Express + MongoDB backend comes next.

## Run

```bash
npm install
npm run dev
```

Demo logins (also shown as one-click buttons on the login page):

| Panel | Email | Password |
|---|---|---|
| Main Lab (Super Admin) | admin@marshall.test | admin123 |
| Partner Lab: CarePlus | careplus@lab.test | lab123 |
| Partner Lab: Shree Sai | shreesai@lab.test | lab123 |
| Partner Lab: HealthFirst | healthfirst@lab.test | lab123 |

Data is saved in localStorage. Use **Reset demo data** in the sidebar to restore the seed data.

## Languages & currency

English (default), Arabic (right-to-left layout), Hindi, French, Spanish, Chinese and Portuguese. Switch from the sidebar, the login page or **Settings → Language & Region**, where the currency is also set (INR, SDG, USD, EUR, AED, SAR or EGP).

- `src/i18n/index.jsx`: provider, `useT()` hook and the language list. The English text is the key: `t('Customers')`, `t('Welcome back, {name}', { name })`. A missing translation falls back to English.
- `src/i18n/locales/*.js`: one dictionary per language.
- `node scripts/extract-i18n.mjs --write`: collects every key from the code and reports missing or mismatched translations per language. Run it after adding UI text.
- Layout uses logical Tailwind classes (`ms-`, `pe-`, `start-`, `text-end`), so it mirrors automatically in Arabic.

## Dashboard & analytics

- **Dashboard:** one date-range filter (7 days, 30 days, 90 days or 6 months) drives the KPI tiles (with change vs the previous period), a trend chart (revenue, bookings or tests), tests by category, top tests, and partner-lab requests (main lab) or business mix (partner lab). A separate "Right now" row shows live counts.
- **Analytics & Reports:** preset or custom date range, a filter by source (main lab), 8 KPIs, trend, revenue by category, staff collections, partner lab performance, top customers, a sortable test-wise summary, and CSV export.
- Every chart has a Chart/Table toggle. Charts use recharts with a colour-blind-checked palette.

## Marketing (WhatsApp campaigns)

- **Marketing:** list of campaigns with search, status filter, duplicate and delete. **New campaign** takes a title, customers, an image and a caption, then saves a draft or sends.
- **Campaign page:** message preview, counts per status, and each customer's status (Pending, Sent, Delivered, Read, Failed).
- A lab can message only its own customers. The main lab cannot message customers referred by partner labs.
- **Sending is simulated** in `src/utils/campaigns.js`; no WhatsApp message leaves the browser. A real send needs the WhatsApp Business API and status webhooks.

## Checks

```bash
npm run build
node scripts/smoke-routes.mjs en ar hi   # server-renders every route per language
```

## Structure

```
src/
  data/tests.js      master test catalog (30 tests with parameters and reference ranges)
  data/seed.js       labs, users, staff, customers, bookings, requests
  store/Store.jsx    app state and all actions (the future API layer)
  utils/helpers.js   pricing, discount, flags, status maps, WhatsApp link
  components/        UI kit, layout, shared modals (result entry, test form, customer form)
  pages/             one file per screen
```

## Core flow

1. The main lab onboards a partner lab (Partner Labs → Add Lab), which generates login credentials.
2. The partner lab adds its own tests (My Tests) and imports the rest from the main lab catalog.
3. The partner lab adds a customer and creates a booking. A discount can be set per test (default 0%).
   - In-house test: Mark Collected → Enter Result → report is generated.
   - Main lab test: a request goes to the main lab, which approves it and assigns staff. The staff member collects the sample at the lab or the customer's home. The main lab marks it collected and enters the result, and the result appears in the partner lab automatically.
4. Each report prints on the letterhead of the lab that performed the test. **Send Report** opens WhatsApp with the customer's number and the report link filled in.
5. The main lab sees partner-lab customers only when a request was raised for them, and only the tests in that request.

## Backend mapping (next phase)

Each action in `Store.jsx` maps 1:1 to a REST endpoint: `createBooking` → `POST /bookings`, `approveRequest` → `PATCH /requests/:id/approve`, and so on. The collections in `seed.js` map to Mongo collections. WhatsApp sending currently uses a `wa.me` link and will move to the WhatsApp Business API with a PDF attachment.

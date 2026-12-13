import { useState } from 'react'
import { Plus, Check } from 'lucide-react'
import { useStore } from '../store/Store'
import { useI18n, LANGUAGES, CURRENCIES, DIAL_CODES } from '../i18n'
import { PageHeader, Card, Field, Tabs, Badge, Modal } from '../components/ui'
import { genPassword, money, fmtLongDate, toIntlNumber } from '../utils/helpers'

export default function Settings() {
  const { lab, user, db, updateLab, addUser, updateUser, notify } = useStore()
  const { t, lang, setLang, currency, setCurrency, dialCode, setDialCode } = useI18n()
  const [tab, setTab] = useState('profile')
  const [f, setF] = useState(lab)
  const [open, setOpen] = useState(false)
  const [u, setU] = useState({ name: '', email: '', password: genPassword(), role: 'Front Desk' })
  const users = db.users.filter((x) => x.labId === lab.id)
  const isAdmin = user.role === 'Admin'
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const saveProfile = (e) => { e.preventDefault(); updateLab(lab.id, f); notify(t('Lab profile updated')) }
  const saveUser = (e) => {
    e.preventDefault()
    if (db.users.some((x) => x.email.toLowerCase() === u.email.toLowerCase())) return notify(t('Email already in use'), 'error')
    addUser({ ...u, labId: lab.id }); notify(t('User added')); setOpen(false); setU({ name: '', email: '', password: genPassword(), role: 'Front Desk' })
  }

  return (
    <>
      <PageHeader title={t('Settings')} subtitle={t('Lab profile (used on report letterhead), users, language and currency')} />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'profile', label: t('Lab Profile') },
        { value: 'users', label: t('Users'), count: users.length },
        { value: 'region', label: t('Language & Region') },
      ]} />

      {tab === 'profile' && (
        <Card className="max-w-3xl">
          <form onSubmit={saveProfile} className="grid grid-cols-2 gap-4">
            <Field label={t('Lab Name')} className="col-span-2"><input className="input" value={f.name} onChange={set('name')} disabled={!isAdmin} /></Field>
            <Field label={t('Owner')}><input className="input" value={f.owner} onChange={set('owner')} disabled={!isAdmin} /></Field>
            <Field label={t('Registration No.')}><input className="input" value={f.regNo} onChange={set('regNo')} disabled={!isAdmin} /></Field>
            <Field label={t('Phone')}><input className="input" value={f.phone} onChange={set('phone')} disabled={!isAdmin} /></Field>
            <Field label={t('Email')}><input className="input" value={f.email} onChange={set('email')} disabled={!isAdmin} /></Field>
            <Field label={t('Address')} className="col-span-2"><input className="input" value={f.address} onChange={set('address')} disabled={!isAdmin} /></Field>
            <Field label={t('City')}><input className="input" value={f.city} onChange={set('city')} disabled={!isAdmin} /></Field>
            <Field label={t('Pincode')}><input className="input" value={f.pincode} onChange={set('pincode')} disabled={!isAdmin} /></Field>
            <Field label={t('Consultant Pathologist (signs reports)')} className="col-span-2"><input className="input" value={f.pathologist} onChange={set('pathologist')} disabled={!isAdmin} /></Field>
            {isAdmin && <div className="col-span-2"><button className="btn-primary">{t('Save Changes')}</button></div>}
          </form>
        </Card>
      )}

      {tab === 'users' && (
        <Card bodyClass="" title={t('Lab Users')} actions={isAdmin && <button className="btn-primary btn-sm" onClick={() => setOpen(true)}><Plus size={14} /> {t('Add User')}</button>}>
          <table className="table">
            <thead><tr><th>{t('Name')}</th><th>{t('Email')}</th><th>{t('Role')}</th><th>{t('Status')}</th>{isAdmin && <th className="text-end">{t('Actions')}</th>}</tr></thead>
            <tbody>{users.map((x) => (
              <tr key={x.id}>
                <td className="font-medium">{x.name}{x.id === user.id && <span className="ms-1 text-xs text-slate-400">({t('you')})</span>}</td>
                <td><span className="ltr">{x.email}</span></td>
                <td><Badge color={x.role === 'Admin' ? 'brand' : 'slate'}>{t(x.role)}</Badge></td>
                <td><Badge color={x.active ? 'emerald' : 'slate'}>{x.active ? t('Active') : t('Disabled')}</Badge></td>
                {isAdmin && <td className="text-end">{x.id !== user.id && <button className="btn-secondary btn-sm" onClick={() => { updateUser(x.id, { active: !x.active }); notify(t('User updated')) }}>{x.active ? t('Disable') : t('Enable')}</button>}</td>}
              </tr>
            ))}</tbody>
          </table>
        </Card>
      )}

      {tab === 'region' && (
        <div className="grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-2">
          <Card title={t('Language')}>
            <p className="mb-3 text-sm text-slate-500">{t('Choose the language for menus, reports and WhatsApp messages. Arabic switches the layout to right-to-left.')}</p>
            <div className="space-y-1.5">
              {LANGUAGES.map((l) => (
                <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-start ${lang === l.code ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <span className="flex h-5 w-5 items-center justify-center">{lang === l.code && <Check size={16} strokeWidth={3} className="text-brand-600" />}</span>
                  <span className="flex-1 font-medium" dir={l.dir}>{l.native}</span>
                  <span className="text-xs text-slate-400">{t(l.label)}{l.code === 'en' && ` · ${t('Default')}`}{l.dir === 'rtl' && ' · RTL'}</span>
                </button>
              ))}
            </div>
          </Card>
          <Card title={t('Currency & Format')}>
            <Field label={t('Currency')}>
              <select className="input" value={currency} onChange={(e) => { setCurrency(e.target.value); notify(t('Currency updated')) }}>
                {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
            </Field>
            <Field label={t('Default country code (WhatsApp)')} className="mt-4">
              <select className="input" value={dialCode} onChange={(e) => { setDialCode(e.target.value); notify(t('Country code updated')) }}>
                {DIAL_CODES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
            </Field>
            <p className="mt-1 text-xs text-slate-500">{t('Used when a mobile number is saved without a country code.')}</p>
            <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{t('Preview')}</div>
              <div className="flex justify-between py-1"><span className="text-slate-500">{t('Amount')}</span><span className="font-semibold">{money(12500)}</span></div>
              <div className="flex justify-between py-1"><span className="text-slate-500">{t('WhatsApp')}</span><span className="ltr font-semibold">+{toIntlNumber('0912345678')}</span></div>
              <div className="flex justify-between py-1"><span className="text-slate-500">{t('Date')}</span><span className="font-semibold">{fmtLongDate(new Date())}</span></div>
            </div>
          </Card>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} size="sm" title={t('Add User')}
        footer={<><button className="btn-secondary" onClick={() => setOpen(false)}>{t('Cancel')}</button><button className="btn-primary" form="user-form">{t('Create User')}</button></>}>
        <form id="user-form" onSubmit={saveUser} className="space-y-3">
          <Field label={`${t('Name')} *`}><input className="input" required value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} /></Field>
          <Field label={`${t('Login Email')} *`}><input className="input" type="email" dir="ltr" required value={u.email} onChange={(e) => setU({ ...u, email: e.target.value })} /></Field>
          <Field label={`${t('Password')} *`}><input className="input" dir="ltr" required value={u.password} onChange={(e) => setU({ ...u, password: e.target.value })} /></Field>
          <Field label={t('Role')}><select className="input" value={u.role} onChange={(e) => setU({ ...u, role: e.target.value })}>{['Admin', 'Front Desk', 'Technician'].map((r) => <option key={r} value={r}>{t(r)}</option>)}</select></Field>
        </form>
      </Modal>
    </>
  )
}

import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Printer, Microscope } from 'lucide-react'
import { useStore } from '../store/Store'
import { SendReportButton } from '../components/shared'
import { fmtDateTime, refRange, flagFor } from '../utils/helpers'
import { useT } from '../i18n'

export default function ReportView() {
  const t = useT()
  const { bookingId, itemId } = useParams()
  const { visibleBookings, getCustomer, getTest, getLab, getRequest } = useStore()
  const b = visibleBookings.find((x) => x.id === bookingId)
  const it = b?.items.find((i) => i.id === itemId)
  if (!it || it.status !== 'completed') return <div className="p-10 text-center text-slate-500">{t('Report not available.')} <Link className="text-brand-600" to="/reports">{t('Back to reports')}</Link></div>

  const c = getCustomer(b.customerId)
  const test = getTest(it.testId)
  const perf = getLab(it.performingLabId) // letterhead = lab where the test was performed
  const referrer = it.performingLabId !== b.labId ? getLab(b.labId) : null
  const req = b.requestId ? getRequest(b.requestId) : null
  const collectedAt = req?.history.find((h) => h.status === 'collected')?.at || b.createdAt

  return (
    <div className="min-h-full bg-slate-100 py-6">
      <div className="no-print mx-auto mb-4 flex max-w-[210mm] items-center justify-between px-2">
        <button onClick={() => window.history.back()} className="btn-secondary"><ArrowLeft size={15} /> {t('Back')}</button>
        <div className="flex gap-2">
          {!b.referred && <SendReportButton booking={b} item={it} customer={c} />}
          <button onClick={() => window.print()} className="btn-primary"><Printer size={15} /> {t('Print / Save PDF')}</button>
        </div>
      </div>

      <div className="print-page mx-auto flex min-h-[297mm] max-w-[210mm] flex-col bg-white shadow-lg">
        {/* Letterhead */}
        <div className="flex items-start justify-between border-b-4 border-brand-600 px-10 pb-5 pt-8">
          <div className="flex items-center gap-3">
            {perf.type === 'main'
              ? <img src="/logo-dark.svg" alt="" className="h-16 shrink-0" />
              : <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-600 text-white"><Microscope size={30} /></div>}
            <div>
              <div className="text-xl font-bold text-brand-900">{perf.name}</div>
              <div className="text-xs text-slate-500">{perf.address}, {perf.city} - {perf.pincode}</div>
              <div className="text-xs text-slate-500">{t('Ph: {phone}', { phone: perf.phone })} · {perf.email}</div>
            </div>
          </div>
          <div className="text-end text-xs text-slate-500">
            <div className="font-semibold uppercase tracking-wide text-brand-700">{t('Laboratory Report')}</div>
            <div>{t('Reg. No: {regNo}', { regNo: perf.regNo })}</div>
          </div>
        </div>

        {/* Patient block */}
        <div className="grid grid-cols-2 gap-x-10 gap-y-1 border-b border-slate-200 bg-slate-50 px-10 py-4 text-[13px]">
          {[
            [t('Patient Name'), <b key="n">{c.name}</b>], [t('Booking ID'), b.id],
            [t('Age / Sex'), t('{age} Yrs / {gender}', { age: c.age, gender: t(c.gender) })], [t('Sample Type'), t(test.sampleType)],
            [t('Mobile'), c.phone], [t('Collected On'), fmtDateTime(collectedAt)],
            [t('Referred By'), referrer ? referrer.name : t('Self')], [t('Reported On'), fmtDateTime(it.result.enteredAt)],
          ].map(([k, v]) => <div key={k} className="flex"><span className="w-28 shrink-0 text-slate-500">{k}</span><span>: {v}</span></div>)}
        </div>

        {/* Results */}
        <div className="flex-1 px-10 py-6">
          <div className="mb-1 text-center text-xs font-semibold uppercase tracking-widest text-slate-400">{t(test.category)}</div>
          <h2 className="mb-4 text-center text-lg font-bold text-slate-900">{test.name}</h2>
          <table className="w-full text-[13px]">
            <thead><tr className="border-y-2 border-slate-800 text-start"><th className="py-2">{t('Test Parameter')}</th><th className="py-2">{t('Result')}</th><th className="py-2">{t('Unit')}</th><th className="py-2">{t('Biological Ref. Interval')}</th></tr></thead>
            <tbody>
              {test.parameters.map((p) => {
                const v = it.result.values[p.name]
                const flag = flagFor(p, v, c.gender)
                return (
                  <tr key={p.name} className="border-b border-slate-100">
                    <td className="py-2">{p.name}</td>
                    <td className={`py-2 ${flag ? 'font-bold text-rose-700' : ''}`}>{v}{flag && <span className="ms-1.5 text-[11px]">{flag === 'Abnormal' ? '*' : flag === 'High' ? 'H' : 'L'}</span>}</td>
                    <td className="py-2 text-slate-600">{p.unit}</td>
                    <td className="py-2 text-slate-600">{refRange(p, c.gender)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className="mt-3 text-[11px] text-slate-500">{t('Method: {method}', { method: test.method })} · {t('H = High, L = Low, * = Abnormal')}</div>
          {it.result.remarks && <div className="mt-4 rounded border border-slate-200 p-3 text-[13px]"><b>{t('Remarks:')}</b> {it.result.remarks}</div>}
          <div className="mt-8 text-center text-xs text-slate-400">*** {t('End of Report')} ***</div>
        </div>

        {/* Signatures */}
        <div className="flex items-end justify-between px-10 pb-6 text-[12px]">
          <div><div className="mb-1 h-8" /><div className="border-t border-slate-400 pt-1 font-medium">{it.result.enteredBy}</div><div className="text-slate-500">{t('Lab Technician')}</div></div>
          <div className="text-end"><div className="mb-1 h-8 font-[cursive] text-lg text-brand-800">{perf.pathologist.split(',')[0]}</div><div className="border-t border-slate-400 pt-1 font-medium">{perf.pathologist}</div><div className="text-slate-500">{t('Consultant Pathologist')}</div></div>
        </div>
        <div className="bg-brand-600 px-10 py-2 text-center text-[10px] text-white">{t("This report is for the referring doctor's use. Results relate only to the sample tested. Please correlate clinically.")}</div>
      </div>
    </div>
  )
}

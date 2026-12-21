import { cn } from '@/lib/utils'

export const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-100'

export function Button({ variant = 'primary', className, ...p }) {
  const v = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    ghost: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    soft: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
    danger: 'bg-red-50 text-red-700 hover:bg-red-100',
  }[variant]
  return (
    <button
      className={cn('inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:opacity-50', v, className)}
      {...p}
    />
  )
}

export const Card = ({ className, ...p }) => (
  <div className={cn('rounded-xl border border-slate-200 bg-white', className)} {...p} />
)

export function PageHeader({ title, desc, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
        {desc && <p className="mt-1 max-w-2xl text-sm text-slate-500">{desc}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

export function StatCard({ label, value, hint }) {
  return (
    <Card className="p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums">{value ?? '-'}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </Card>
  )
}

const BADGE = {
  disetujui: 'bg-emerald-50 text-emerald-700',
  hadir: 'bg-emerald-50 text-emerald-700',
  selesai: 'bg-blue-50 text-blue-700',
  menunggu: 'bg-amber-50 text-amber-700',
  pengajuan: 'bg-amber-50 text-amber-700',
  izin: 'bg-sky-50 text-sky-700',
  sakit: 'bg-violet-50 text-violet-700',
  ditolak: 'bg-red-50 text-red-700',
  alpa: 'bg-red-50 text-red-700',
}
export function Badge({ children }) {
  const k = String(children ?? '').toLowerCase()
  return (
    <span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize', BADGE[k] || 'bg-slate-100 text-slate-600')}>
      {children}
    </span>
  )
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={cn('max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-md px-2 text-xl leading-none text-slate-400 hover:text-slate-700" aria-label="Tutup">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, type = 'text', options = [], className, hint, ...p }) {
  return (
    <label className={cn('block text-sm', className)}>
      {type === 'checkbox' ? (
        <span className="flex items-center gap-2 font-medium text-slate-700">
          <input type="checkbox" className="size-4 rounded border-slate-300" checked={!!p.value} {...{ ...p, value: undefined }} />
          {label}
        </span>
      ) : (
        <>
          <span className="mb-1 block font-medium text-slate-700">
            {label}
            {p.required && <span className="text-red-600"> *</span>}
          </span>
          {type === 'select' ? (
            <select className={inputCls} {...p}>
              <option value="">Pilih...</option>
              {options.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          ) : type === 'textarea' ? (
            <textarea rows={3} className={inputCls} {...p} />
          ) : (
            <input type={type} className={inputCls} {...p} />
          )}
        </>
      )}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  )
}

export function DataTable({ columns, rows, loading, empty = 'Belum ada data.' }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              {columns.map((c, i) => (
                <th key={i} className="whitespace-nowrap px-4 py-3 font-semibold">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-400">Memuat data...</td></tr>
            ) : !rows?.length ? (
              <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-400">{empty}</td></tr>
            ) : (
              rows.map((r, i) => (
                <tr key={r.id ?? i} className="hover:bg-slate-50/60">
                  {columns.map((c, j) => (
                    <td key={j} className="px-4 py-3 align-top">{c.render ? c.render(r) : (r[c.key] ?? '-')}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Button, DataTable, Field, Modal, PageHeader, inputCls } from '@/components/ui'

/**
 * Halaman CRUD generik.
 * onSave(form, row) dan onDelete(row) boleh dioverride; harus mengembalikan pesan error (string) atau null.
 */
export default function CrudPage({
  title, desc, table, view, select = '*', orderBy = 'created_at', asc = false,
  columns, fields, toForm, onSave, onDelete, addLabel = 'Tambah', canEdit = () => true,
  canAdd = true, rowActions, headerExtra, wide = true,
}) {
  const supabase = createClient()
  const { data, loading, error, reload } = useData(
    () => supabase.from(view || table).select(select).order(orderBy, { ascending: asc }),
    [table, view]
  )
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  const rows = (data || []).filter((r) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()))
  const visible = fields.filter((f) => !(modal?.row && f.onlyNew))

  const open = (row) => {
    setForm(row ? (toForm ? toForm(row) : row) : Object.fromEntries(fields.map((f) => [f.name, f.default ?? ''])))
    setModal({ row })
    setErr('')
  }
  const set = (f) => (e) =>
    setForm((s) => ({ ...s, [f.name]: f.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setErr('')
    let message = null
    if (onSave) {
      message = await onSave(form, modal.row)
    } else {
      const payload = Object.fromEntries(
        fields.map((f) => {
          const v = form[f.name]
          if (f.type === 'checkbox') return [f.name, !!v]
          if (v === '' || v === undefined) return [f.name, null]
          return [f.name, f.type === 'number' ? Number(v) : v]
        })
      )
      const res = modal.row
        ? await supabase.from(table).update(payload).eq('id', modal.row.id)
        : await supabase.from(table).insert(payload)
      message = res.error?.message ?? null
    }
    setSaving(false)
    if (message) return setErr(message)
    setModal(null)
    reload()
  }

  async function remove(row) {
    if (!confirm('Hapus data ini? Tindakan ini tidak dapat dibatalkan.')) return
    const message = onDelete ? await onDelete(row) : (await supabase.from(table).delete().eq('id', row.id)).error?.message
    if (message) alert(message)
    else reload()
  }

  const cols = [
    ...columns,
    {
      label: 'Aksi',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          {rowActions?.(r, reload)}
          {canEdit(r) && <Button variant="ghost" className="!px-2.5 !py-1" onClick={() => open(r)}>Ubah</Button>}
          {canEdit(r) && <Button variant="danger" className="!px-2.5 !py-1" onClick={() => remove(r)}>Hapus</Button>}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title={title} desc={desc}>
        {headerExtra}
        {canAdd && <Button onClick={() => open(null)}>+ {addLabel}</Button>}
      </PageHeader>
      <input className={`${inputCls} mb-4 max-w-sm`} placeholder="Cari data..." value={q} onChange={(e) => setQ(e.target.value)} />
      {error && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <DataTable columns={cols} rows={rows} loading={loading} />
      {modal && (
        <Modal title={modal.row ? `Ubah ${title}` : `${addLabel} ${title}`} onClose={() => setModal(null)} wide={wide}>
          <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
            {visible.map((f) => (
              <Field
                key={f.name}
                label={f.label}
                type={f.type}
                options={f.options}
                hint={f.hint}
                step={f.type === 'number' ? 'any' : undefined}
                required={f.required === true || (f.required === 'new' && !modal.row)}
                value={form[f.name] ?? ''}
                onChange={set(f)}
                className={f.type === 'textarea' ? 'sm:col-span-2' : ''}
              />
            ))}
            {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{err}</p>}
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="ghost" onClick={() => setModal(null)}>Batal</Button>
              <Button disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

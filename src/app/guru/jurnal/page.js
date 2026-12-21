'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Badge, Button, DataTable, Field, Modal, PageHeader } from '@/components/ui'
import { tgl } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const [filter, setFilter] = useState('menunggu')
  const [sel, setSel] = useState(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const { data, loading, reload } = useData(() => {
    let q = supabase.from('jurnal').select('*, penempatan(siswa(profiles(nama)), dudi(nama))').order('tanggal', { ascending: false })
    if (filter) q = q.eq('status', filter)
    return q
  }, [filter])

  async function decide(status) {
    setBusy(true)
    const { error } = await supabase.from('jurnal').update({ status, catatan_guru: note || null }).eq('id', sel.id)
    setBusy(false)
    if (error) return alert(error.message)
    setSel(null)
    reload()
  }

  return (
    <>
      <PageHeader title="Jurnal Siswa" desc="Periksa jurnal harian siswa bimbingan, lalu setujui atau minta perbaikan." />
      <div className="mb-4 flex flex-wrap gap-2">
        {[['menunggu', 'Menunggu'], ['disetujui', 'Disetujui'], ['ditolak', 'Ditolak'], ['', 'Semua']].map(([v, l]) => (
          <Button key={l} variant={filter === v ? 'primary' : 'ghost'} onClick={() => setFilter(v)}>{l}</Button>
        ))}
      </div>
      <DataTable
        loading={loading}
        rows={data}
        empty="Tidak ada jurnal pada filter ini."
        columns={[
          { label: 'Tanggal', render: (r) => tgl(r.tanggal) },
          { label: 'Siswa', render: (r) => <><p className="font-medium">{r.penempatan?.siswa?.profiles?.nama}</p><p className="text-xs text-slate-400">{r.penempatan?.dudi?.nama}</p></> },
          { label: 'Kegiatan', render: (r) => <span className="line-clamp-2 max-w-sm">{r.kegiatan}</span> },
          { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
          { label: 'Aksi', render: (r) => <Button variant="soft" className="!px-2.5 !py-1" onClick={() => { setSel(r); setNote(r.catatan_guru ?? '') }}>Periksa</Button> },
        ]}
      />
      {sel && (
        <Modal title={`Jurnal ${tgl(sel.tanggal)}`} onClose={() => setSel(null)}>
          <p className="text-sm font-semibold">{sel.penempatan?.siswa?.profiles?.nama}</p>
          <p className="mt-3 text-sm font-medium text-slate-500">Kegiatan</p>
          <p className="whitespace-pre-wrap text-sm">{sel.kegiatan}</p>
          {sel.kendala && <><p className="mt-3 text-sm font-medium text-slate-500">Kendala</p><p className="whitespace-pre-wrap text-sm">{sel.kendala}</p></>}
          <Field className="mt-4" label="Catatan untuk siswa" type="textarea" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="danger" disabled={busy} onClick={() => decide('ditolak')}>Tolak</Button>
            <Button disabled={busy} onClick={() => decide('disetujui')}>Setujui</Button>
          </div>
        </Modal>
      )}
    </>
  )
}

'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Button, DataTable, Field, Modal, PageHeader } from '@/components/ui'
import { nilaiAkhir, one } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const { data, loading, reload } = useData(() =>
    supabase.from('penempatan').select('id, siswa(nis, profiles(nama)), dudi(nama), penilaian(*)').in('status', ['disetujui', 'selesai'])
  )
  const [sel, setSel] = useState(null)
  const [f, setF] = useState({})
  const [err, setErr] = useState('')

  const open = (r) => {
    const n = one(r.penilaian) || {}
    setF({ nilai_teknis: n.nilai_teknis ?? '', nilai_sikap: n.nilai_sikap ?? '', nilai_disiplin: n.nilai_disiplin ?? '', catatan: n.catatan ?? '' })
    setSel(r)
    setErr('')
  }

  async function save(e) {
    e.preventDefault()
    const payload = {
      penempatan_id: sel.id,
      nilai_teknis: Number(f.nilai_teknis), nilai_sikap: Number(f.nilai_sikap), nilai_disiplin: Number(f.nilai_disiplin),
      catatan: f.catatan || null, updated_at: new Date().toISOString(),
    }
    const { error } = await supabase.from('penilaian').upsert(payload, { onConflict: 'penempatan_id' })
    if (error) return setErr(error.message)
    setSel(null)
    reload()
  }

  const num = (name, label) => (
    <Field label={label} type="number" min="0" max="100" required value={f[name]} onChange={(e) => setF({ ...f, [name]: e.target.value })} />
  )

  return (
    <>
      <PageHeader title="Penilaian" desc="Beri nilai teknis, sikap, dan disiplin untuk setiap siswa bimbingan (0–100)." />
      <DataTable
        loading={loading}
        rows={data}
        empty="Belum ada siswa untuk dinilai."
        columns={[
          { label: 'Siswa', render: (r) => <><p className="font-medium">{r.siswa?.profiles?.nama}</p><p className="text-xs text-slate-400">NIS {r.siswa?.nis ?? '-'}</p></> },
          { label: 'DUDI', render: (r) => r.dudi?.nama },
          { label: 'Teknis', render: (r) => one(r.penilaian)?.nilai_teknis ?? '-' },
          { label: 'Sikap', render: (r) => one(r.penilaian)?.nilai_sikap ?? '-' },
          { label: 'Disiplin', render: (r) => one(r.penilaian)?.nilai_disiplin ?? '-' },
          { label: 'Nilai akhir', render: (r) => <b>{nilaiAkhir(one(r.penilaian)) ?? '-'}</b> },
          { label: 'Aksi', render: (r) => <Button variant="soft" className="!px-2.5 !py-1" onClick={() => open(r)}>{one(r.penilaian) ? 'Ubah' : 'Nilai'}</Button> },
        ]}
      />
      {sel && (
        <Modal title={`Nilai ${sel.siswa?.profiles?.nama}`} onClose={() => setSel(null)}>
          <form onSubmit={save} className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {num('nilai_teknis', 'Teknis')}{num('nilai_sikap', 'Sikap')}{num('nilai_disiplin', 'Disiplin')}
            </div>
            <Field label="Catatan" type="textarea" value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />
            {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setSel(null)}>Batal</Button>
              <Button>Simpan nilai</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

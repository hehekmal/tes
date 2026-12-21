'use client'
import { useState } from 'react'
import { useProfile } from '@/components/AppShell'
import { useMyPenempatan } from '@/lib/useMyPenempatan'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Badge, Button, Card, Field, Modal, PageHeader } from '@/components/ui'
import { tgl } from '@/lib/utils'

export default function Page() {
  const { profile } = useProfile()
  const supabase = createClient()
  const my = useMyPenempatan()
  const dudi = useData(() => supabase.from('dudi_status').select('*').eq('aktif', true).order('nama'))
  const [sel, setSel] = useState(null)
  const [f, setF] = useState({ tanggal_mulai: '', tanggal_selesai: '' })
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')

  const p = my.p
  const aktif = p && p.status !== 'ditolak'

  async function ajukan(e) {
    e.preventDefault()
    setErr('')
    const { error } = await supabase.from('penempatan').insert({
      siswa_id: profile.id, dudi_id: sel.id, status: 'pengajuan',
      tanggal_mulai: f.tanggal_mulai || null, tanggal_selesai: f.tanggal_selesai || null,
    })
    if (error) return setErr(error.message.includes('penempatan_siswa_aktif') ? 'Anda sudah memiliki pengajuan aktif.' : error.message)
    setSel(null)
    my.reload()
  }

  async function batalkan() {
    if (!confirm('Batalkan pengajuan ini?')) return
    const { error } = await supabase.from('penempatan').delete().eq('id', p.id)
    if (error) return alert(error.message)
    my.reload()
  }

  const list = (dudi.data || []).filter((d) => JSON.stringify(d).toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader title="Tempat Magang" desc="Pilih DUDI yang tersedia lalu ajukan penempatan. Admin sekolah akan memprosesnya." />
      {aktif && (
        <Card className="mb-6 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">Penempatan Anda</p>
              <h2 className="text-lg font-bold">{p.dudi?.nama}</h2>
              <p className="text-sm text-slate-500">{p.tanggal_mulai ? `${tgl(p.tanggal_mulai)} – ${tgl(p.tanggal_selesai)}` : 'Periode belum ditentukan'}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge>{p.status}</Badge>
              {p.status === 'pengajuan' && <Button variant="danger" onClick={batalkan}>Batalkan</Button>}
            </div>
          </div>
        </Card>
      )}
      {p?.status === 'ditolak' && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Pengajuan sebelumnya ditolak{p.catatan ? `: ${p.catatan}` : ''}. Silakan pilih DUDI lain.</p>}
      {!aktif && (
        <>
          <input className="mb-4 w-full max-w-sm rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Cari DUDI..." value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="grid gap-4 md:grid-cols-2">
            {dudi.loading && <p className="text-sm text-slate-400">Memuat...</p>}
            {list.map((d) => {
              const sisa = d.kuota - d.terisi
              return (
                <Card key={d.id} className="flex flex-col p-5">
                  <h3 className="font-bold">{d.nama}</h3>
                  <p className="text-sm text-slate-500">{[d.bidang, d.kota].filter(Boolean).join(' · ')}</p>
                  <p className="mt-2 text-sm text-slate-600">{d.alamat}</p>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className={`text-sm font-semibold ${sisa > 0 ? 'text-emerald-700' : 'text-red-600'}`}>{sisa > 0 ? `Sisa kuota ${sisa}` : 'Kuota penuh'}</span>
                    <Button disabled={sisa <= 0} onClick={() => { setSel(d); setErr('') }}>Ajukan</Button>
                  </div>
                </Card>
              )
            })}
          </div>
          {!dudi.loading && list.length === 0 && <p className="text-sm text-slate-400">Belum ada DUDI yang tersedia.</p>}
        </>
      )}
      {sel && (
        <Modal title={`Ajukan magang di ${sel.nama}`} onClose={() => setSel(null)}>
          <form onSubmit={ajukan} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tanggal mulai" type="date" required value={f.tanggal_mulai} onChange={(e) => setF({ ...f, tanggal_mulai: e.target.value })} />
              <Field label="Tanggal selesai" type="date" required value={f.tanggal_selesai} onChange={(e) => setF({ ...f, tanggal_selesai: e.target.value })} />
            </div>
            {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setSel(null)}>Batal</Button>
              <Button>Kirim pengajuan</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

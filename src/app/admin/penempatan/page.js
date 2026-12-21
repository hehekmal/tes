'use client'
import Link from 'next/link'
import CrudPage from '@/components/CrudPage'
import { Badge, Button } from '@/components/ui'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { tgl } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const siswa = useData(() => supabase.from('siswa').select('id, nis, profiles(nama)'))
  const guru = useData(() => supabase.from('guru').select('id, profiles(nama)'))
  const dudi = useData(() => supabase.from('dudi').select('id, nama').order('nama'))

  const opt = (d, f) => (d.data || []).map(f)
  const fields = [
    { name: 'siswa_id', label: 'Siswa', type: 'select', required: true, options: opt(siswa, (s) => ({ value: s.id, label: `${s.profiles?.nama} (${s.nis ?? '-'})` })) },
    { name: 'dudi_id', label: 'DUDI', type: 'select', required: true, options: opt(dudi, (d) => ({ value: d.id, label: d.nama })) },
    { name: 'guru_id', label: 'Guru pembimbing', type: 'select', options: opt(guru, (g) => ({ value: g.id, label: g.profiles?.nama })) },
    { name: 'status', label: 'Status', type: 'select', required: true, default: 'disetujui', options: ['pengajuan', 'disetujui', 'ditolak', 'selesai'].map((v) => ({ value: v, label: v })) },
    { name: 'tanggal_mulai', label: 'Tanggal mulai', type: 'date' },
    { name: 'tanggal_selesai', label: 'Tanggal selesai', type: 'date' },
    { name: 'angkatan', label: 'Angkatan' },
    { name: 'nomor_surat', label: 'Nomor surat' },
    { name: 'catatan', label: 'Catatan', type: 'textarea' },
  ]

  async function setStatus(r, status, reload) {
    const patch = { status }
    if (status === 'disetujui' && !r.nomor_surat) patch.nomor_surat = `${r.id.slice(0, 4).toUpperCase()}/PKL/${new Date().getFullYear()}`
    const { error } = await supabase.from('penempatan').update(patch).eq('id', r.id)
    if (error) alert(error.message)
    else reload()
  }

  return (
    <CrudPage
      title="Penempatan"
      desc="Setujui pengajuan siswa, tentukan guru pembimbing, dan cetak surat pengantar."
      table="penempatan"
      select="*, siswa(nis, kelas, profiles(nama)), dudi(nama), guru(profiles(nama))"
      fields={fields}
      addLabel="Plot"
      columns={[
        { label: 'Siswa', render: (r) => <><p className="font-medium">{r.siswa?.profiles?.nama}</p><p className="text-xs text-slate-400">{r.siswa?.kelas}</p></> },
        { label: 'DUDI', render: (r) => r.dudi?.nama },
        { label: 'Pembimbing', render: (r) => r.guru?.profiles?.nama || <span className="text-slate-400">Belum ditentukan</span> },
        { label: 'Periode', render: (r) => (r.tanggal_mulai ? `${tgl(r.tanggal_mulai)} – ${tgl(r.tanggal_selesai)}` : '-') },
        { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
      ]}
      rowActions={(r, reload) => (
        <>
          {r.status === 'pengajuan' && <Button variant="soft" className="!px-2.5 !py-1" onClick={() => setStatus(r, 'disetujui', reload)}>Setujui</Button>}
          {r.status === 'pengajuan' && <Button variant="ghost" className="!px-2.5 !py-1" onClick={() => setStatus(r, 'ditolak', reload)}>Tolak</Button>}
          {['disetujui', 'selesai'].includes(r.status) && (
            <Link href={`/admin/penempatan/${r.id}/surat`} className="rounded-lg bg-blue-50 px-2.5 py-1 text-sm font-semibold text-blue-700 hover:bg-blue-100">Surat</Link>
          )}
        </>
      )}
    />
  )
}

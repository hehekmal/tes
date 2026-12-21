'use client'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Badge, DataTable, PageHeader } from '@/components/ui'
import { tgl } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const { data, loading } = useData(() =>
    supabase.from('penempatan').select('*, siswa(nis, kelas, jurusan, profiles(nama, no_hp)), dudi(nama, alamat, telepon)').in('status', ['disetujui', 'selesai']).order('created_at', { ascending: false })
  )
  return (
    <>
      <PageHeader title="Siswa Bimbingan" desc="Daftar siswa yang Anda bimbing beserta tempat magangnya." />
      <DataTable
        loading={loading}
        rows={data}
        empty="Belum ada siswa bimbingan."
        columns={[
          { label: 'Siswa', render: (r) => <><p className="font-medium">{r.siswa?.profiles?.nama}</p><p className="text-xs text-slate-400">NIS {r.siswa?.nis ?? '-'}</p></> },
          { label: 'Kelas', render: (r) => [r.siswa?.kelas, r.siswa?.jurusan].filter(Boolean).join(' · ') || '-' },
          { label: 'No. HP', render: (r) => r.siswa?.profiles?.no_hp || '-' },
          { label: 'DUDI', render: (r) => <><p>{r.dudi?.nama}</p><p className="text-xs text-slate-400">{r.dudi?.telepon}</p></> },
          { label: 'Periode', render: (r) => `${tgl(r.tanggal_mulai)} – ${tgl(r.tanggal_selesai)}` },
          { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
        ]}
      />
    </>
  )
}

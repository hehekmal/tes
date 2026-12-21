'use client'
import { useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Badge, Card, DataTable, PageHeader, StatCard } from '@/components/ui'
import { tgl } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const pen = useData(() => supabase.from('penempatan').select('id, siswa(nis, kelas, profiles(nama)), dudi(nama), guru(profiles(nama))').eq('status', 'disetujui'))
  const jur = useData(() => supabase.from('jurnal').select('id, penempatan_id, tanggal, status, kegiatan, penempatan(siswa(profiles(nama)))').order('tanggal', { ascending: false }).limit(1000))
  const abs = useData(() => supabase.from('absensi').select('penempatan_id, status').limit(1000))

  const rows = useMemo(() => {
    const by = (list, pid) => (list || []).filter((x) => x.penempatan_id === pid)
    return (pen.data || []).map((p) => {
      const j = by(jur.data, p.id)
      const a = by(abs.data, p.id)
      return {
        id: p.id, nama: p.siswa?.profiles?.nama, kelas: p.siswa?.kelas, dudi: p.dudi?.nama, guru: p.guru?.profiles?.nama,
        jurnal: j.length, disetujui: j.filter((x) => x.status === 'disetujui').length,
        hadir: a.filter((x) => x.status === 'hadir').length, tidak: a.filter((x) => x.status !== 'hadir').length,
      }
    })
  }, [pen.data, jur.data, abs.data])

  const totalJ = jur.data?.length ?? 0
  const menunggu = (jur.data || []).filter((j) => j.status === 'menunggu').length
  const hadirTotal = (abs.data || []).filter((a) => a.status === 'hadir').length
  const pct = abs.data?.length ? Math.round((hadirTotal / abs.data.length) * 100) : 0

  return (
    <>
      <PageHeader title="Monitoring" desc="Pantau kehadiran dan jurnal seluruh siswa magang aktif." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Siswa aktif" value={pen.data?.length} />
        <StatCard label="Jurnal masuk" value={totalJ} />
        <StatCard label="Jurnal menunggu" value={menunggu} />
        <StatCard label="Tingkat kehadiran" value={`${pct}%`} />
      </div>
      <h2 className="mb-2 font-bold">Rekap per siswa</h2>
      <DataTable
        loading={pen.loading}
        rows={rows}
        empty="Belum ada siswa yang magang."
        columns={[
          { label: 'Siswa', render: (r) => <><p className="font-medium">{r.nama}</p><p className="text-xs text-slate-400">{r.kelas}</p></> },
          { label: 'DUDI', key: 'dudi' },
          { label: 'Pembimbing', render: (r) => r.guru || '-' },
          { label: 'Jurnal (disetujui/total)', render: (r) => `${r.disetujui}/${r.jurnal}` },
          { label: 'Hadir', key: 'hadir' },
          { label: 'Izin/Sakit/Alpa', key: 'tidak' },
        ]}
      />
      <h2 className="mb-2 mt-8 font-bold">Jurnal terbaru</h2>
      <DataTable
        loading={jur.loading}
        rows={(jur.data || []).slice(0, 10)}
        columns={[
          { label: 'Tanggal', render: (r) => tgl(r.tanggal) },
          { label: 'Siswa', render: (r) => r.penempatan?.siswa?.profiles?.nama },
          { label: 'Kegiatan', render: (r) => <span className="line-clamp-2 max-w-md">{r.kegiatan}</span> },
          { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
        ]}
      />
    </>
  )
}

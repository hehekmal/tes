'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Badge, DataTable, Field, PageHeader } from '@/components/ui'
import { today } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const [date, setDate] = useState(today())
  const { data, loading } = useData(
    () => supabase.from('absensi').select('*, penempatan(siswa(profiles(nama)), dudi(nama))').eq('tanggal', date).order('jam_masuk'),
    [date]
  )
  return (
    <>
      <PageHeader title="Absensi Siswa" desc="Pantau kehadiran siswa bimbingan per tanggal." />
      <div className="mb-4 max-w-xs"><Field label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      <DataTable
        loading={loading}
        rows={data}
        empty="Belum ada absensi pada tanggal ini."
        columns={[
          { label: 'Siswa', render: (r) => <><p className="font-medium">{r.penempatan?.siswa?.profiles?.nama}</p><p className="text-xs text-slate-400">{r.penempatan?.dudi?.nama}</p></> },
          { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
          { label: 'Masuk', render: (r) => r.jam_masuk?.slice(0, 5) ?? '-' },
          { label: 'Keluar', render: (r) => r.jam_keluar?.slice(0, 5) ?? '-' },
          { label: 'Lokasi', render: (r) => (r.lokasi_valid == null ? '-' : r.lokasi_valid ? 'Sesuai' : 'Di luar radius') },
          { label: 'Keterangan', render: (r) => r.keterangan || '-' },
        ]}
      />
    </>
  )
}

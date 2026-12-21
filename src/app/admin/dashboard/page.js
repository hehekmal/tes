'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Badge, Card, PageHeader, StatCard } from '@/components/ui'

export default function Page() {
  const supabase = createClient()
  const [s, setS] = useState(null)

  useEffect(() => {
    ;(async () => {
      const count = (t, f) => {
        const q = supabase.from(t).select('id', { count: 'exact', head: true })
        return (f ? f(q) : q).then((r) => r.count ?? 0)
      }
      const [siswa, guru, dudi, aktif, pengajuan, jurnal] = await Promise.all([
        count('siswa'), count('guru'), count('dudi'),
        count('penempatan', (q) => q.eq('status', 'disetujui')),
        count('penempatan', (q) => q.eq('status', 'pengajuan')),
        count('jurnal', (q) => q.eq('status', 'menunggu')),
      ])
      const { data: recent } = await supabase.from('penempatan').select('id, status, siswa(profiles(nama)), dudi(nama)').order('created_at', { ascending: false }).limit(6)
      const { data: kuota } = await supabase.from('dudi_status').select('id, nama, kuota, terisi').eq('aktif', true).order('terisi', { ascending: false }).limit(6)
      setS({ siswa, guru, dudi, aktif, pengajuan, jurnal, recent: recent || [], kuota: kuota || [] })
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!s) return <p className="text-sm text-slate-400">Memuat...</p>
  return (
    <>
      <PageHeader title="Dashboard Admin" desc="Ringkasan pelaksanaan magang di sekolah." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Siswa terdaftar" value={s.siswa} />
        <StatCard label="Guru pembimbing" value={s.guru} />
        <StatCard label="DUDI mitra" value={s.dudi} />
        <StatCard label="Siswa magang aktif" value={s.aktif} />
        <StatCard label="Pengajuan menunggu" value={s.pengajuan} hint="Perlu disetujui admin" />
        <StatCard label="Jurnal belum diperiksa" value={s.jurnal} />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Penempatan terbaru</h2>
            <Link href="/admin/penempatan" className="text-sm font-semibold text-blue-600">Lihat semua</Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {s.recent.length === 0 && <li className="py-6 text-center text-sm text-slate-400">Belum ada penempatan.</li>}
            {s.recent.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{r.siswa?.profiles?.nama}</p>
                  <p className="truncate text-xs text-slate-500">{r.dudi?.nama}</p>
                </div>
                <Badge>{r.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-bold">Kuota DUDI</h2>
          <ul className="space-y-3">
            {s.kuota.length === 0 && <li className="py-6 text-center text-sm text-slate-400">Belum ada DUDI.</li>}
            {s.kuota.map((d) => (
              <li key={d.id} className="text-sm">
                <div className="mb-1 flex justify-between"><span className="truncate font-medium">{d.nama}</span><span className="tabular-nums text-slate-500">{d.terisi}/{d.kuota}</span></div>
                <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-blue-600" style={{ width: `${d.kuota ? Math.min(100, (d.terisi / d.kuota) * 100) : 0}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

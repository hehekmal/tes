'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Badge, Card, PageHeader, StatCard } from '@/components/ui'
import { today, tgl } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const [s, setS] = useState(null)

  useEffect(() => {
    ;(async () => {
      const head = (t, f) => f(supabase.from(t).select('id', { count: 'exact', head: true })).then((r) => r.count ?? 0)
      const [siswa, menunggu, hadir, tidak] = await Promise.all([
        head('penempatan', (q) => q.eq('status', 'disetujui')),
        head('jurnal', (q) => q.eq('status', 'menunggu')),
        head('absensi', (q) => q.eq('tanggal', today()).eq('status', 'hadir')),
        head('absensi', (q) => q.eq('tanggal', today()).neq('status', 'hadir')),
      ])
      const { data: pending } = await supabase.from('jurnal').select('id, tanggal, kegiatan, penempatan(siswa(profiles(nama)))').eq('status', 'menunggu').order('tanggal', { ascending: false }).limit(5)
      setS({ siswa, menunggu, hadir, tidak, pending: pending || [] })
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!s) return <p className="text-sm text-slate-400">Memuat...</p>
  return (
    <>
      <PageHeader title="Dashboard Guru" desc="Ringkasan siswa bimbingan Anda hari ini." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Siswa bimbingan" value={s.siswa} />
        <StatCard label="Jurnal menunggu" value={s.menunggu} />
        <StatCard label="Hadir hari ini" value={s.hadir} />
        <StatCard label="Izin / sakit / alpa" value={s.tidak} />
      </div>
      <Card className="mt-6 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Jurnal yang perlu diperiksa</h2>
          <Link href="/guru/jurnal" className="text-sm font-semibold text-blue-600">Buka semua</Link>
        </div>
        <ul className="divide-y divide-slate-100">
          {s.pending.length === 0 && <li className="py-6 text-center text-sm text-slate-400">Semua jurnal sudah diperiksa.</li>}
          {s.pending.map((j) => (
            <li key={j.id} className="flex items-start justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium">{j.penempatan?.siswa?.profiles?.nama} <span className="font-normal text-slate-400">· {tgl(j.tanggal)}</span></p>
                <p className="line-clamp-1 text-slate-500">{j.kegiatan}</p>
              </div>
              <Badge>menunggu</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}

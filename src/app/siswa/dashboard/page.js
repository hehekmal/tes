'use client'
import Link from 'next/link'
import { useProfile } from '@/components/AppShell'
import { useMyPenempatan } from '@/lib/useMyPenempatan'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Badge, Card, PageHeader, StatCard } from '@/components/ui'
import { tgl, today } from '@/lib/utils'

export default function Page() {
  const { profile } = useProfile()
  const supabase = createClient()
  const { p, loading } = useMyPenempatan()
  const stats = useData(async () => {
    if (!p) return { data: null }
    const [j, a] = await Promise.all([
      supabase.from('jurnal').select('status').eq('penempatan_id', p.id),
      supabase.from('absensi').select('tanggal, status').eq('penempatan_id', p.id),
    ])
    return { data: { jurnal: j.data || [], absensi: a.data || [] } }
  }, [p?.id])

  if (loading) return <p className="text-sm text-slate-400">Memuat...</p>
  const j = stats.data?.jurnal || []
  const a = stats.data?.absensi || []
  const hariIni = a.find((x) => x.tanggal === today())

  return (
    <>
      <PageHeader title={`Halo, ${profile.nama.split(' ')[0]}`} desc="Pantau status magang, jurnal, dan kehadiran Anda." />
      {!p || p.status === 'ditolak' ? (
        <Card className="p-6">
          <h2 className="font-bold">{p ? 'Pengajuan sebelumnya ditolak' : 'Anda belum memilih tempat magang'}</h2>
          <p className="mt-1 text-sm text-slate-500">Pilih DUDI yang tersedia dan ajukan penempatan.</p>
          <Link href="/siswa/dudi" className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Pilih tempat magang</Link>
        </Card>
      ) : (
        <>
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">Tempat magang</p>
                <h2 className="text-xl font-bold">{p.dudi?.nama}</h2>
                <p className="text-sm text-slate-500">{p.dudi?.alamat}</p>
              </div>
              <Badge>{p.status}</Badge>
            </div>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              <div><p className="text-slate-500">Periode</p><p className="font-medium">{p.tanggal_mulai ? `${tgl(p.tanggal_mulai)} – ${tgl(p.tanggal_selesai)}` : '-'}</p></div>
              <div><p className="text-slate-500">Guru pembimbing</p><p className="font-medium">{p.guru?.profiles?.nama ?? 'Belum ditentukan'}</p></div>
              <div><p className="text-slate-500">Kontak DUDI</p><p className="font-medium">{p.dudi?.kontak_person || '-'} {p.dudi?.telepon}</p></div>
            </div>
          </Card>
          {p.status === 'disetujui' && (
            <>
              <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard label="Jurnal ditulis" value={j.length} />
                <StatCard label="Jurnal disetujui" value={j.filter((x) => x.status === 'disetujui').length} />
                <StatCard label="Hari hadir" value={a.filter((x) => x.status === 'hadir').length} />
                <StatCard label="Absen hari ini" value={hariIni ? hariIni.status : 'Belum'} />
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/siswa/absensi" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Absen sekarang</Link>
                <Link href="/siswa/jurnal" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold">Tulis jurnal</Link>
              </div>
            </>
          )}
        </>
      )}
    </>
  )
}

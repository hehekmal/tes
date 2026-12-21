'use client'
import { useMyPenempatan } from '@/lib/useMyPenempatan'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Card, PageHeader, StatCard } from '@/components/ui'
import { nilaiAkhir } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const { p, loading } = useMyPenempatan()
  const { data: n } = useData(
    () => (p ? supabase.from('penilaian').select('*').eq('penempatan_id', p.id).maybeSingle() : Promise.resolve({ data: null })),
    [p?.id]
  )
  if (loading) return <p className="text-sm text-slate-400">Memuat...</p>
  return (
    <>
      <PageHeader title="Nilai Magang" desc="Penilaian dari guru pembimbing." />
      {!n ? (
        <Card className="p-6 text-sm text-slate-500">Nilai belum diberikan oleh guru pembimbing.</Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Teknis" value={n.nilai_teknis} />
            <StatCard label="Sikap" value={n.nilai_sikap} />
            <StatCard label="Disiplin" value={n.nilai_disiplin} />
            <StatCard label="Nilai akhir" value={nilaiAkhir(n)} />
          </div>
          {n.catatan && <Card className="mt-5 p-5"><p className="text-sm font-medium text-slate-500">Catatan guru</p><p className="mt-1 whitespace-pre-wrap">{n.catatan}</p></Card>}
        </>
      )}
    </>
  )
}

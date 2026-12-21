'use client'
import { useState } from 'react'
import { useMyPenempatan } from '@/lib/useMyPenempatan'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Badge, Button, Card, DataTable, PageHeader } from '@/components/ui'
import { jarak, nowTime, today, tgl } from '@/lib/utils'

const getPos = () =>
  new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('Perangkat tidak mendukung GPS.'))
    navigator.geolocation.getCurrentPosition(res, () => rej(new Error('Izin lokasi ditolak. Aktifkan GPS dan izinkan akses lokasi.')), { enableHighAccuracy: true, timeout: 15000 })
  })

export default function Page() {
  const supabase = createClient()
  const { p, loading } = useMyPenempatan()
  const { data, reload } = useData(
    () => (p ? supabase.from('absensi').select('*').eq('penempatan_id', p.id).order('tanggal', { ascending: false }).limit(60) : Promise.resolve({ data: [] })),
    [p?.id]
  )
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  if (loading) return <p className="text-sm text-slate-400">Memuat...</p>
  if (p?.status !== 'disetujui')
    return <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">Absensi dapat dilakukan setelah penempatan magang Anda disetujui.</p>

  const row = (data || []).find((r) => r.tanggal === today())

  async function run(fn) {
    setBusy(true)
    setMsg(null)
    try {
      await fn()
      reload()
    } catch (e) {
      setMsg(e.message)
    }
    setBusy(false)
  }

  const masuk = () => run(async () => {
    const pos = await getPos()
    const { latitude: lat, longitude: lng } = pos.coords
    const d = p.dudi
    if (d.latitude != null && d.longitude != null) {
      const m = Math.round(jarak(lat, lng, d.latitude, d.longitude))
      if (m > (d.radius_meter || 200)) throw new Error(`Anda berada ${m} m dari lokasi magang (maksimal ${d.radius_meter || 200} m).`)
    }
    const { error } = await supabase.from('absensi').insert({
      penempatan_id: p.id, tanggal: today(), jam_masuk: nowTime(), status: 'hadir', latitude: lat, longitude: lng, lokasi_valid: true,
    })
    if (error) throw error
  })

  const keluar = () => run(async () => {
    const { error } = await supabase.from('absensi').update({ jam_keluar: nowTime() }).eq('id', row.id)
    if (error) throw error
  })

  const izin = (status) => run(async () => {
    const keterangan = prompt(`Keterangan ${status}:`)
    if (!keterangan) throw new Error('Keterangan wajib diisi.')
    const { error } = await supabase.from('absensi').insert({ penempatan_id: p.id, tanggal: today(), status, keterangan })
    if (error) throw error
  })

  return (
    <>
      <PageHeader title="Absensi" desc={`Absen dilakukan di lokasi ${p.dudi?.nama}. Lokasi Anda divalidasi dengan GPS.`} />
      <Card className="mb-6 p-5">
        <p className="text-sm text-slate-500">{tgl(new Date())}</p>
        {row ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Badge>{row.status}</Badge>
              <span className="text-sm">Masuk {row.jam_masuk?.slice(0, 5) ?? '-'} · Pulang {row.jam_keluar?.slice(0, 5) ?? '-'}</span>
            </div>
            {row.status === 'hadir' && !row.jam_keluar && <Button disabled={busy} onClick={keluar}>Absen pulang</Button>}
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            <Button disabled={busy} onClick={masuk}>{busy ? 'Memeriksa lokasi...' : 'Absen masuk'}</Button>
            <Button variant="ghost" disabled={busy} onClick={() => izin('izin')}>Izin</Button>
            <Button variant="ghost" disabled={busy} onClick={() => izin('sakit')}>Sakit</Button>
          </div>
        )}
        {msg && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      </Card>
      <h2 className="mb-2 font-bold">Riwayat</h2>
      <DataTable
        rows={data}
        columns={[
          { label: 'Tanggal', render: (r) => tgl(r.tanggal) },
          { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
          { label: 'Masuk', render: (r) => r.jam_masuk?.slice(0, 5) ?? '-' },
          { label: 'Pulang', render: (r) => r.jam_keluar?.slice(0, 5) ?? '-' },
          { label: 'Keterangan', render: (r) => r.keterangan || '-' },
        ]}
      />
    </>
  )
}

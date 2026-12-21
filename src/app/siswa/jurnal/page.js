'use client'
import CrudPage from '@/components/CrudPage'
import { Badge } from '@/components/ui'
import { useMyPenempatan } from '@/lib/useMyPenempatan'
import { createClient } from '@/lib/supabase/client'
import { today, tgl } from '@/lib/utils'

export default function Page() {
  const supabase = createClient()
  const { p, loading } = useMyPenempatan()
  if (loading) return <p className="text-sm text-slate-400">Memuat...</p>
  if (p?.status !== 'disetujui')
    return <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">Jurnal dapat diisi setelah penempatan magang Anda disetujui.</p>

  return (
    <CrudPage
      title="Jurnal Harian"
      desc="Catat kegiatan magang setiap hari. Jurnal yang disetujui guru tidak dapat diubah."
      table="jurnal"
      orderBy="tanggal"
      addLabel="Tulis"
      wide={false}
      canEdit={(r) => r.status !== 'disetujui'}
      fields={[
        { name: 'tanggal', label: 'Tanggal', type: 'date', required: true, default: today() },
        { name: 'kegiatan', label: 'Kegiatan yang dilakukan', type: 'textarea', required: true },
        { name: 'kendala', label: 'Kendala (jika ada)', type: 'textarea' },
      ]}
      columns={[
        { label: 'Tanggal', render: (r) => tgl(r.tanggal) },
        { label: 'Kegiatan', render: (r) => <span className="line-clamp-2 max-w-sm">{r.kegiatan}</span> },
        { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
        { label: 'Catatan guru', render: (r) => r.catatan_guru || '-' },
      ]}
      onSave={async (f, row) => {
        const v = { tanggal: f.tanggal, kegiatan: f.kegiatan, kendala: f.kendala || null }
        const res = row
          ? await supabase.from('jurnal').update(v).eq('id', row.id)
          : await supabase.from('jurnal').insert({ ...v, penempatan_id: p.id })
        if (res.error?.code === '23505') return 'Jurnal untuk tanggal ini sudah ada.'
        return res.error?.message ?? null
      }}
    />
  )
}

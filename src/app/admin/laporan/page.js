'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Button, DataTable, Field, PageHeader } from '@/components/ui'
import { downloadCSV, nilaiAkhir, tgl } from '@/lib/utils'

const nm = (x) => x?.profiles?.nama ?? ''

const REPORTS = {
  siswa: {
    label: 'Data siswa',
    q: (s) => s.from('siswa').select('*, profiles(nama, email, no_hp)'),
    map: (r) => ({ Nama: nm(r), NIS: r.nis, Kelas: r.kelas, Jurusan: r.jurusan, Angkatan: r.angkatan, Email: r.profiles?.email, 'No HP': r.profiles?.no_hp }),
  },
  dudi: {
    label: 'Data DUDI',
    q: (s) => s.from('dudi_status').select('*').order('nama'),
    map: (r) => ({ Nama: r.nama, Bidang: r.bidang, Kota: r.kota, Kontak: r.kontak_person, Telepon: r.telepon, Kuota: r.kuota, Terisi: r.terisi }),
  },
  penempatan: {
    label: 'Penempatan per angkatan',
    q: (s) => s.from('penempatan').select('*, siswa(nis, kelas, angkatan, profiles(nama)), dudi(nama), guru(profiles(nama))').order('angkatan'),
    map: (r) => ({ Angkatan: r.angkatan ?? r.siswa?.angkatan, Siswa: nm(r.siswa), NIS: r.siswa?.nis, Kelas: r.siswa?.kelas, DUDI: r.dudi?.nama, Pembimbing: nm(r.guru), Mulai: r.tanggal_mulai, Selesai: r.tanggal_selesai, Status: r.status }),
  },
  jurnal: {
    label: 'Jurnal harian',
    q: (s) => s.from('jurnal').select('*, penempatan(siswa(profiles(nama)), dudi(nama))').order('tanggal', { ascending: false }),
    map: (r) => ({ Tanggal: r.tanggal, Siswa: nm(r.penempatan?.siswa), DUDI: r.penempatan?.dudi?.nama, Kegiatan: r.kegiatan, Kendala: r.kendala, Status: r.status, 'Catatan guru': r.catatan_guru }),
  },
  absensi: {
    label: 'Absensi',
    q: (s) => s.from('absensi').select('*, penempatan(siswa(profiles(nama)), dudi(nama))').order('tanggal', { ascending: false }),
    map: (r) => ({ Tanggal: r.tanggal, Siswa: nm(r.penempatan?.siswa), DUDI: r.penempatan?.dudi?.nama, Status: r.status, Masuk: r.jam_masuk, Keluar: r.jam_keluar, Keterangan: r.keterangan }),
  },
  nilai: {
    label: 'Penilaian akhir',
    q: (s) => s.from('penilaian').select('*, penempatan(siswa(nis, profiles(nama)), dudi(nama))'),
    map: (r) => ({ Siswa: nm(r.penempatan?.siswa), NIS: r.penempatan?.siswa?.nis, DUDI: r.penempatan?.dudi?.nama, Teknis: r.nilai_teknis, Sikap: r.nilai_sikap, Disiplin: r.nilai_disiplin, 'Nilai akhir': nilaiAkhir(r), Catatan: r.catatan }),
  },
}

export default function Page() {
  const supabase = createClient()
  const [key, setKey] = useState('siswa')
  const rep = REPORTS[key]
  const { data, loading } = useData(() => rep.q(supabase).limit(2000), [key])
  const rows = (data || []).map(rep.map)
  const cols = rows[0] ? Object.keys(rows[0]).map((k) => ({ label: k, render: (r) => r[k] ?? '-' })) : []

  return (
    <>
      <PageHeader title="Laporan" desc="Unduh data sebagai file Excel (CSV) atau cetak menjadi PDF.">
        <Button variant="ghost" onClick={() => window.print()} disabled={!rows.length}>Cetak / PDF</Button>
        <Button onClick={() => downloadCSV(`simmas-${key}-${new Date().toISOString().slice(0, 10)}.csv`, rows)} disabled={!rows.length}>Unduh Excel (CSV)</Button>
      </PageHeader>
      <div className="no-print mb-4 max-w-xs">
        <Field label="Jenis laporan" type="select" value={key} onChange={(e) => setKey(e.target.value)} options={Object.entries(REPORTS).map(([v, r]) => ({ value: v, label: r.label }))} />
      </div>
      <p className="mb-2 hidden font-bold print:block">{rep.label} · dicetak {tgl(new Date())}</p>
      <DataTable columns={cols.length ? cols : [{ label: rep.label }]} rows={rows} loading={loading} />
    </>
  )
}

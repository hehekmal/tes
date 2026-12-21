'use client'
import CrudPage from '@/components/CrudPage'
import { Badge } from '@/components/ui'

const fields = [
  { name: 'nama', label: 'Nama perusahaan / instansi', required: true },
  { name: 'bidang', label: 'Bidang usaha' },
  { name: 'alamat', label: 'Alamat', type: 'textarea' },
  { name: 'kota', label: 'Kota' },
  { name: 'kontak_person', label: 'Kontak person' },
  { name: 'telepon', label: 'Telepon' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'kuota', label: 'Kuota siswa', type: 'number', required: true, default: 1 },
  { name: 'latitude', label: 'Latitude', type: 'number', hint: 'Untuk validasi lokasi absensi (opsional)' },
  { name: 'longitude', label: 'Longitude', type: 'number' },
  { name: 'radius_meter', label: 'Radius absen (meter)', type: 'number', default: 200 },
  { name: 'aktif', label: 'DUDI aktif (dapat dipilih siswa)', type: 'checkbox', default: true },
]

export default function Page() {
  return (
    <CrudPage
      title="DUDI"
      desc="Dunia usaha dan dunia industri mitra tempat siswa magang."
      table="dudi"
      view="dudi_status"
      orderBy="nama"
      asc
      fields={fields}
      columns={[
        { label: 'Nama', render: (r) => <span className="font-medium">{r.nama}</span> },
        { label: 'Bidang', key: 'bidang' },
        { label: 'Kota', key: 'kota' },
        { label: 'Kontak', render: (r) => [r.kontak_person, r.telepon].filter(Boolean).join(' · ') || '-' },
        { label: 'Kuota', render: (r) => `${r.terisi}/${r.kuota}` },
        { label: 'Status', render: (r) => <Badge>{r.aktif ? 'aktif' : 'nonaktif'}</Badge> },
      ]}
    />
  )
}

'use client'
import CrudPage from '@/components/CrudPage'
import { createClient } from '@/lib/supabase/client'
import { adminApi } from '@/lib/adminApi'

const CFG = {
  siswa: {
    title: 'Siswa',
    desc: 'Kelola akun dan data siswa peserta magang.',
    detail: [
      { name: 'nis', label: 'NIS', required: true },
      { name: 'kelas', label: 'Kelas' },
      { name: 'jurusan', label: 'Jurusan' },
      { name: 'angkatan', label: 'Angkatan' },
      { name: 'alamat', label: 'Alamat', type: 'textarea' },
    ],
    cols: [
      { label: 'NIS', key: 'nis' },
      { label: 'Kelas', key: 'kelas' },
      { label: 'Jurusan', key: 'jurusan' },
      { label: 'Angkatan', key: 'angkatan' },
    ],
  },
  guru: {
    title: 'Guru Pembimbing',
    desc: 'Kelola akun guru yang membimbing siswa magang.',
    detail: [
      { name: 'nip', label: 'NIP', required: true },
      { name: 'bidang', label: 'Bidang / Mata pelajaran' },
    ],
    cols: [
      { label: 'NIP', key: 'nip' },
      { label: 'Bidang', key: 'bidang' },
    ],
  },
}

export default function PersonPage({ role }) {
  const supabase = createClient()
  const c = CFG[role]
  const fields = [
    { name: 'nama', label: 'Nama lengkap', required: true },
    { name: 'email', label: 'Email (untuk login)', type: 'email', required: true, onlyNew: true },
    { name: 'password', label: 'Password', type: 'password', required: 'new', hint: 'Minimal 6 karakter. Saat mengubah, kosongkan jika tidak diganti.' },
    { name: 'no_hp', label: 'No. HP' },
    ...c.detail,
  ]
  const detailKeys = c.detail.map((d) => d.name)

  return (
    <CrudPage
      title={c.title}
      desc={c.desc}
      table={role}
      select="*, profiles(nama, email, no_hp)"
      fields={fields}
      columns={[
        { label: 'Nama', render: (r) => <span className="font-medium">{r.profiles?.nama}</span> },
        ...c.cols,
        { label: 'Email', render: (r) => r.profiles?.email },
        { label: 'No. HP', render: (r) => r.profiles?.no_hp || '-' },
      ]}
      toForm={(r) => ({
        id: r.id,
        nama: r.profiles?.nama ?? '',
        email: r.profiles?.email ?? '',
        no_hp: r.profiles?.no_hp ?? '',
        password: '',
        ...Object.fromEntries(detailKeys.map((k) => [k, r[k] ?? ''])),
      })}
      onSave={async (f, row) => {
        const detail = Object.fromEntries(detailKeys.map((k) => [k, f[k] || null]))
        if (!row) return adminApi('POST', { role, email: f.email, password: f.password, nama: f.nama, no_hp: f.no_hp, detail })
        let res = await supabase.from('profiles').update({ nama: f.nama, no_hp: f.no_hp || null }).eq('id', row.id)
        if (res.error) return res.error.message
        res = await supabase.from(role).update(detail).eq('id', row.id)
        if (res.error) return res.error.message
        return f.password ? adminApi('PATCH', { id: row.id, password: f.password }) : null
      }}
      onDelete={(r) => adminApi('DELETE', { id: r.id })}
    />
  )
}

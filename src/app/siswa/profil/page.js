'use client'
import { useState } from 'react'
import { useProfile } from '@/components/AppShell'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'
import { Button, Card, Field, PageHeader } from '@/components/ui'

export default function Page() {
  const { profile, setProfile } = useProfile()
  const supabase = createClient()
  const { data: siswa } = useData(() => supabase.from('siswa').select('*').eq('id', profile.id).single())
  const [f, setF] = useState(null)
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState(null)

  const form = f ?? (siswa ? { nama: profile.nama, no_hp: profile.no_hp ?? '', alamat: siswa.alamat ?? '' } : null)
  if (!form) return <p className="text-sm text-slate-400">Memuat...</p>

  async function save(e) {
    e.preventDefault()
    const a = await supabase.from('profiles').update({ nama: form.nama, no_hp: form.no_hp || null }).eq('id', profile.id)
    const b = await supabase.from('siswa').update({ alamat: form.alamat || null }).eq('id', profile.id)
    const error = a.error || b.error
    if (!error) setProfile({ ...profile, nama: form.nama, no_hp: form.no_hp })
    setMsg(error ? { bad: true, t: error.message } : { t: 'Profil disimpan.' })
  }

  async function changePw(e) {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: pw })
    setMsg(error ? { bad: true, t: error.message } : { t: 'Password diperbarui.' })
    if (!error) setPw('')
  }

  return (
    <>
      <PageHeader title="Profil" desc="Perbarui data diri dan password Anda." />
      {msg && <p className={`mb-4 rounded-lg p-3 text-sm ${msg.bad ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{msg.t}</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <form onSubmit={save} className="space-y-3">
            <Field label="Nama lengkap" required value={form.nama} onChange={(e) => setF({ ...form, nama: e.target.value })} />
            <Field label="Email" value={profile.email ?? ''} disabled readOnly />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Field label="NIS" value={siswa.nis ?? ''} disabled readOnly />
              <Field label="Kelas" value={siswa.kelas ?? ''} disabled readOnly />
            </div>
            <Field label="No. HP" value={form.no_hp} onChange={(e) => setF({ ...form, no_hp: e.target.value })} />
            <Field label="Alamat" type="textarea" value={form.alamat} onChange={(e) => setF({ ...form, alamat: e.target.value })} />
            <Button>Simpan profil</Button>
          </form>
        </Card>
        <Card className="h-fit p-5">
          <form onSubmit={changePw} className="space-y-3">
            <h2 className="font-bold">Ganti password</h2>
            <Field label="Password baru" type="password" minLength={6} required value={pw} onChange={(e) => setPw(e.target.value)} />
            <Button>Perbarui password</Button>
          </form>
        </Card>
      </div>
    </>
  )
}

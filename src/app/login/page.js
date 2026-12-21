'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, Field } from '@/components/ui'

export default function LoginPage() {
  const supabase = createClient()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setErr('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setLoading(false)
      return setErr('Email atau password salah.')
    }
    const { data: p } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
    if (!p) {
      setLoading(false)
      return setErr('Profil akun tidak ditemukan. Hubungi administrator sekolah.')
    }
    router.replace(`/${p.role}/dashboard`)
    router.refresh()
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-blue-600 p-12 text-white lg:flex">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">SIMMAS</Link>
        <div>
          <h2 className="text-4xl font-bold leading-tight">Magang lebih teratur,<br />dari penempatan sampai penilaian.</h2>
          <p className="mt-4 max-w-md text-blue-100">Satu sistem untuk siswa, guru pembimbing, dan administrator sekolah.</p>
        </div>
        <p className="text-sm text-blue-200">Sistem Informasi Manajemen Magang Siswa</p>
      </div>
      <div className="grid place-items-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <div>
            <h1 className="text-2xl font-bold">Masuk ke SIMMAS</h1>
            <p className="mt-1 text-sm text-slate-500">Gunakan akun yang diberikan oleh sekolah.</p>
          </div>
          <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          <Field label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
          <Button className="w-full" disabled={loading}>{loading ? 'Memproses...' : 'Masuk'}</Button>
          <p className="text-center text-sm text-slate-500">Belum punya akun? Minta administrator sekolah membuatkan akun Anda.</p>
        </form>
      </div>
    </div>
  )
}

import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { createClient as createAdminClient } from '@supabase/supabase-js'

// Hanya admin yang boleh memanggil route ini. Memakai SERVICE ROLE KEY (server-side saja).
async function guard() {
  const store = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: { getAll: () => store.getAll(), setAll: () => {} },
  })
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (data?.role !== 'admin') return null
  return createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

const fail = (msg, status = 400) => NextResponse.json({ error: msg }, { status })

export async function POST(req) {
  const admin = await guard()
  if (!admin) return fail('Tidak diizinkan', 403)
  const { role, email, password, nama, no_hp, detail } = await req.json()
  if (!['siswa', 'guru'].includes(role)) return fail('Role tidak valid')
  if (!email || !password || password.length < 6) return fail('Email dan password (min. 6 karakter) wajib diisi')

  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: { nama },
  })
  if (error) return fail(error.message)
  const id = data.user.id

  // profil dibuat oleh trigger sebagai 'siswa'; atur role & data sesungguhnya di sini
  let res = await admin.from('profiles').upsert({ id, email, role, nama, no_hp: no_hp || null })
  if (!res.error) res = await admin.from(role).insert({ id, ...detail })
  if (res.error) {
    await admin.auth.admin.deleteUser(id)
    return fail(res.error.message)
  }
  return NextResponse.json({ ok: true, id })
}

export async function PATCH(req) {
  const admin = await guard()
  if (!admin) return fail('Tidak diizinkan', 403)
  const { id, password } = await req.json()
  if (!id || !password || password.length < 6) return fail('Password minimal 6 karakter')
  const { error } = await admin.auth.admin.updateUserById(id, { password })
  return error ? fail(error.message) : NextResponse.json({ ok: true })
}

export async function DELETE(req) {
  const admin = await guard()
  if (!admin) return fail('Tidak diizinkan', 403)
  const { id } = await req.json()
  const { error } = await admin.auth.admin.deleteUser(id)
  return error ? fail(error.message) : NextResponse.json({ ok: true })
}

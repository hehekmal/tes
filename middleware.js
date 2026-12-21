import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function middleware(request) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )
  const go = (to) => {
    const r = NextResponse.redirect(new URL(to, request.url))
    response.cookies.getAll().forEach((c) => r.cookies.set(c))
    return r
  }

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname
  const section = ['admin', 'guru', 'siswa'].find((r) => path === '/' + r || path.startsWith('/' + r + '/'))

  if (section && !user) return go('/login')
  if (user) {
    const { data: p } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    const role = p?.role
    if (path === '/login' && role) return go(`/${role}/dashboard`)
    if (section && role) {
      if (section !== role) return go(`/${role}/dashboard`)
      if (path === '/' + section) return go(`/${role}/dashboard`)
    }
  }
  return response
}

export const config = { matcher: ['/admin/:path*', '/guru/:path*', '/siswa/:path*', '/login'] }

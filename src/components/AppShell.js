'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const Ctx = createContext(null)
export const useProfile = () => useContext(Ctx)

const NAV = {
  admin: [
    ['Dashboard', '/admin/dashboard'],
    ['Data Siswa', '/admin/siswa'],
    ['Guru Pembimbing', '/admin/guru'],
    ['DUDI', '/admin/dudi'],
    ['Penempatan', '/admin/penempatan'],
    ['Monitoring', '/admin/monitoring'],
    ['Laporan', '/admin/laporan'],
  ],
  guru: [
    ['Dashboard', '/guru/dashboard'],
    ['Siswa Bimbingan', '/guru/siswa'],
    ['Jurnal', '/guru/jurnal'],
    ['Absensi', '/guru/absensi'],
    ['Penilaian', '/guru/penilaian'],
  ],
  siswa: [
    ['Dashboard', '/siswa/dashboard'],
    ['Tempat Magang', '/siswa/dudi'],
    ['Jurnal Harian', '/siswa/jurnal'],
    ['Absensi', '/siswa/absensi'],
    ['Nilai', '/siswa/nilai'],
    ['Profil', '/siswa/profil'],
  ],
}
const ROLE_LABEL = { admin: 'Administrator', guru: 'Guru Pembimbing', siswa: 'Siswa' }

function Bell({ userId }) {
  const supabase = createClient()
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)

  const load = async () => {
    const { data } = await supabase.from('notifikasi').select('*').eq('user_id', userId)
      .order('created_at', { ascending: false }).limit(15)
    setItems(data || [])
  }
  useEffect(() => {
    load()
    const ch = supabase
      .channel('notif-' + userId)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifikasi', filter: `user_id=eq.${userId}` }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  const unread = items.filter((i) => !i.dibaca).length
  const readAll = async () => {
    await supabase.from('notifikasi').update({ dibaca: true }).eq('user_id', userId).eq('dibaca', false)
    load()
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
        aria-label="Notifikasi"
      >
        Notifikasi
        {unread > 0 && (
          <span className="ml-1.5 rounded-full bg-red-600 px-1.5 py-0.5 text-[11px] font-bold text-white">{unread}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[85vw] rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="text-sm font-semibold">Notifikasi</span>
            {unread > 0 && <button onClick={readAll} className="text-xs font-semibold text-blue-600">Tandai dibaca</button>}
          </div>
          <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-400">Belum ada notifikasi.</li>}
            {items.map((n) => (
              <li key={n.id}>
                <Link href={n.tautan || '#'} onClick={() => setOpen(false)} className={cn('block px-4 py-3 text-sm hover:bg-slate-50', !n.dibaca && 'bg-blue-50/50')}>
                  <p className="font-semibold">{n.judul}</p>
                  <p className="text-slate-500">{n.isi}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{new Date(n.created_at).toLocaleString('id-ID')}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default function AppShell({ role, children }) {
  const supabase = createClient()
  const router = useRouter()
  const pathname = usePathname()
  const [profile, setProfile] = useState(null)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.replace('/login')
      const { data } = await supabase.from('profiles').select('id, role, nama, email, no_hp').eq('id', user.id).single()
      if (!data || data.role !== role) return router.replace('/login')
      setProfile(data)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    router.replace('/login')
  }

  if (!profile) return <div className="grid min-h-screen place-items-center text-sm text-slate-400">Memuat...</div>

  return (
    <Ctx.Provider value={{ profile, setProfile }}>
      <div className="min-h-screen lg:flex">
        <aside
          className={cn(
            'no-print fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0',
            menu ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <Link href="/" className="px-6 py-5 text-xl font-extrabold tracking-tight text-blue-600">SIMMAS</Link>
          <nav className="flex-1 space-y-1 px-3">
            {NAV[role].map(([label, href]) => {
              const active = pathname === href || pathname.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenu(false)}
                  className={cn('block rounded-lg px-3 py-2 text-sm font-medium', active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100')}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
          <div className="border-t border-slate-100 p-4 text-sm">
            <p className="truncate font-semibold">{profile.nama}</p>
            <p className="text-xs text-slate-500">{ROLE_LABEL[role]}</p>
            <button onClick={logout} className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50">Keluar</button>
          </div>
        </aside>
        {menu && <div className="no-print fixed inset-0 z-20 bg-slate-900/30 lg:hidden" onClick={() => setMenu(false)} />}

        <div className="min-w-0 flex-1">
          <header className="no-print flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
            <button onClick={() => setMenu(true)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium lg:hidden">Menu</button>
            <p className="hidden text-sm text-slate-500 lg:block">Halo, <span className="font-semibold text-slate-800">{profile.nama}</span></p>
            <Bell userId={profile.id} />
          </header>
          <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
        </div>
      </div>
    </Ctx.Provider>
  )
}

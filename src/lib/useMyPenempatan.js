'use client'
import { useProfile } from '@/components/AppShell'
import { createClient } from '@/lib/supabase/client'
import { useData } from '@/lib/useData'

// Penempatan terbaru milik siswa yang sedang login
export function useMyPenempatan() {
  const { profile } = useProfile()
  const supabase = createClient()
  const r = useData(
    () =>
      supabase
        .from('penempatan')
        .select('*, dudi(*), guru(nip, profiles(nama, no_hp))')
        .eq('siswa_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(1),
    [profile.id]
  )
  return { ...r, p: r.data?.[0] ?? null }
}

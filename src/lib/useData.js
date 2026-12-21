'use client'
import { useCallback, useEffect, useState } from 'react'

// fn harus mengembalikan promise Supabase ({ data, error })
export function useData(fn, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(async () => {
    setLoading(true)
    const r = await fn()
    setData(r.data ?? null)
    setError(r.error?.message ?? null)
    setLoading(false)
  }, deps)
  useEffect(() => { run() }, [run])
  return { data, error, loading, reload: run }
}

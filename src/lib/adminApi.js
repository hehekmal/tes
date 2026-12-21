// Memanggil route server /api/admin/users. Mengembalikan pesan error (string) atau null.
export async function adminApi(method, body) {
  const res = await fetch('/api/admin/users', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const j = await res.json().catch(() => ({}))
  return res.ok ? null : j.error || 'Terjadi kesalahan'
}

export const cn = (...a) => a.filter(Boolean).join(' ')

export const tgl = (d) =>
  d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'

// YYYY-MM-DD berdasarkan zona waktu perangkat
export const today = () => new Date().toLocaleDateString('en-CA')
export const nowTime = () => new Date().toTimeString().slice(0, 8)

// Jarak dua koordinat dalam meter (Haversine)
export function jarak(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const rad = (x) => (x * Math.PI) / 180
  const dLat = rad(lat2 - lat1)
  const dLon = rad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

// Unduh array of object sebagai CSV (bisa dibuka di Excel)
export function downloadCSV(filename, rows) {
  if (!rows.length) return
  const keys = Object.keys(rows[0])
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
  const csv = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

export const nilaiAkhir = (n) =>
  n ? Math.round(((n.nilai_teknis ?? 0) + (n.nilai_sikap ?? 0) + (n.nilai_disiplin ?? 0)) / 3) : null

export const one = (x) => (Array.isArray(x) ? x[0] : x)

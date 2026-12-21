import Link from 'next/link'

const roles = [
  ['Untuk Siswa', 'Jurnal & Kehadiran', 'Catat jurnal harian dan isi daftar hadir secara digital dari mana saja, kapan saja.'],
  ['Untuk Guru Pembimbing', 'Monitoring Terpadu', 'Pantau aktivitas, setujui jurnal, dan evaluasi performa siswa dalam satu dashboard.'],
  ['Untuk Admin Sekolah', 'Manajemen Penempatan', 'Kelola data DUDI, plotting pembimbing, dan cetak surat pengantar secara otomatis.'],
]
const steps = [
  ['Registrasi DUDI', 'Admin sekolah mendaftarkan daftar industri (DUDI) dan menetapkan kuota penempatan siswa.'],
  ['Pengajuan Siswa', 'Siswa memilih atau mengajukan tempat magang melalui dashboard masing-masing.'],
  ['Persetujuan & Surat', 'Sekolah mencetak surat pengantar otomatis untuk diserahkan ke pihak industri.'],
  ['Monitoring', 'Siswa mengisi jurnal harian, guru memantau perkembangan secara real-time dari sistem.'],
]

function Mockup() {
  const bars = [40, 62, 48, 80, 70, 92, 76]
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-blue-900/10 sm:p-4" aria-label="Tampilan dashboard SIMMAS">
      <div className="flex gap-3">
        <div className="hidden w-32 shrink-0 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs sm:block">
          <p className="mb-2 font-extrabold text-blue-600">SIMMAS</p>
          {['Dashboard', 'Siswa', 'DUDI', 'Penempatan', 'Monitoring'].map((m, i) => (
            <p key={m} className={`rounded-md px-2 py-1.5 ${i === 0 ? 'bg-blue-100 font-semibold text-blue-700' : 'text-slate-500'}`}>{m}</p>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[['Siswa', '324'], ['DUDI', '212'], ['Jurnal baru', '38']].map(([l, v]) => (
              <div key={l} className="rounded-lg border border-slate-100 p-2.5">
                <p className="text-slate-500">{l}</p>
                <p className="text-xl font-bold">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex h-28 items-end gap-2 rounded-lg border border-slate-100 p-3">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-blue-500/80" style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="mt-3 space-y-1.5 text-xs">
            {['Rina A. disetujui di PT Teknologi Nusantara', 'Jurnal Dimas menunggu persetujuan'].map((t) => (
              <p key={t} className="rounded-md bg-slate-50 px-3 py-2 text-slate-600">{t}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <div className="bg-white">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-xl font-extrabold tracking-tight text-blue-600">SIMMAS</Link>
          <nav className="hidden gap-7 text-sm font-medium text-slate-600 sm:flex">
            <a href="#features" className="hover:text-slate-900">Fitur</a>
            <a href="#panduan" className="hover:text-slate-900">Panduan</a>
            <a href="#keamanan" className="hover:text-slate-900">Keamanan</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="px-3 py-2 text-sm font-semibold text-slate-700">Masuk</Link>
            <Link href="/login" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Mulai Sekarang</Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="text-sm font-semibold text-blue-600">Sistem Informasi Manajemen Magang Siswa</p>
          <h1 className="mt-3 text-5xl font-extrabold tracking-tight sm:text-6xl">Magang lebih teratur.</h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
            Platform manajemen magang siswa SMK yang menghubungkan sekolah, guru pembimbing, dan dunia usaha dalam satu sistem terpadu.
          </p>
          <ul className="mt-6 space-y-2 text-slate-700">
            {['Penempatan magang terpusat & transparan', 'Monitoring kehadiran & jurnal real-time', 'Koordinasi sekolah, guru, dan industri'].map((t) => (
              <li key={t} className="flex gap-2"><span className="text-blue-600">✓</span>{t}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">Mulai Sekarang</Link>
            <a href="#features" className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">Lihat Fitur</a>
          </div>
        </div>
        <div className="relative">
          <Mockup />
          <span className="absolute -bottom-4 left-4 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold shadow-lg">
            <span className="mr-2 inline-block size-2 rounded-full bg-emerald-500" />Live · 324 Siswa
          </span>
        </div>
      </section>

      <section id="features" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Solusi untuk setiap peran.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {roles.map(([who, title, desc]) => (
              <div key={title} className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-sm font-semibold text-blue-600">{who}</p>
                <h3 className="mt-2 text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Akurasi data, setiap hari.</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-600">
            SIMMAS memastikan akurasi data kehadiran dengan pencatatan presisi dan validasi lokasi magang.
          </p>
          <ul className="mt-6 space-y-2 text-slate-700">
            {['Export Laporan Otomatis (PDF/Excel)', 'Notifikasi Real-time untuk Guru', 'Riwayat Penempatan per Angkatan'].map((t) => (
              <li key={t} className="flex gap-2"><span className="text-blue-600">✓</span>{t}</li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[['Jurnal Disetujui', '142'], ['Absensi Tercatat', '98%'], ['Siswa Aktif', '324'], ['Perusahaan Mitra', '200+']].map(([l, v]) => (
            <div key={l} className="rounded-xl border border-slate-200 p-5">
              <p className="text-sm text-slate-500">{l}</p>
              <p className="mt-1 text-3xl font-bold tabular-nums">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="panduan" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Empat langkah, satu sistem.</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t} className="rounded-xl border border-slate-200 bg-white p-6">
                <span className="grid size-9 place-items-center rounded-full bg-blue-600 font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="keamanan" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Data siswa tetap terlindungi.</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
          Setiap pengguna hanya melihat data yang menjadi haknya: siswa hanya data miliknya, guru hanya siswa bimbingannya, dan hanya admin yang dapat membuat akun.
        </p>
      </section>

      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl rounded-2xl bg-blue-600 px-8 py-14 text-center text-white">
          <h2 className="text-3xl font-bold sm:text-4xl">Siap untuk digitalisasi magang?</h2>
          <p className="mx-auto mt-3 max-w-xl text-blue-100">Tingkatkan efisiensi pemantauan dan evaluasi siswa magang dengan platform yang dirancang untuk produktivitas maksimal.</p>
          <Link href="/login" className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-blue-700 hover:bg-blue-50">Masuk ke Dashboard</Link>
        </div>
      </section>

      <footer className="border-t border-slate-100">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-4">
          <div className="sm:col-span-1">
            <p className="text-xl font-extrabold text-blue-600">SIMMAS</p>
            <p className="mt-2 text-sm text-slate-500">Sistem Informasi Manajemen Magang Siswa untuk SMK modern.</p>
          </div>
          <div className="text-sm">
            <p className="font-semibold">Produk</p>
            <ul className="mt-3 space-y-2 text-slate-500">
              <li><a href="#features">Fitur</a></li><li><a href="#panduan">Panduan</a></li><li><a href="#keamanan">Keamanan</a></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="font-semibold">Akses</p>
            <ul className="mt-3 space-y-2 text-slate-500">
              <li><Link href="/login">Siswa</Link></li><li><Link href="/login">Guru Pembimbing</Link></li><li><Link href="/login">Administrator</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="font-semibold">Legal</p>
            <ul className="mt-3 space-y-2 text-slate-500"><li>Kebijakan Privasi</li><li>Ketentuan Layanan</li></ul>
          </div>
        </div>
        <p className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">© 2026 SIMMAS. Didesain untuk pendidikan Indonesia. · Versi 2.0.0</p>
      </footer>
    </div>
  )
}

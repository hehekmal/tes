# SIMMAS - Sistem Informasi Manajemen Magang Siswa

Next.js 15 (App Router, JavaScript), Tailwind CSS 4, Supabase (Auth + Postgres + Realtime).

## Cara menjalankan

1. **Buat project Supabase** di https://supabase.com lalu buka **SQL Editor**.
2. Jalankan isi `supabase/schema.sql` (tabel, RLS, trigger, notifikasi realtime).
   Opsional: `supabase/seed.sql` untuk contoh data DUDI.
3. **Authentication > Sign In / Providers**: matikan *Allow new users to sign up* (akun hanya dibuat admin).
   Agar admin bisa membuat akun tanpa konfirmasi email, tidak perlu pengaturan lain (akun dibuat dengan email terkonfirmasi).
4. **Buat admin pertama**: Authentication > Users > *Add user* (isi email + password, centang auto confirm).
   Lalu jalankan `supabase/make_admin.sql` (ganti emailnya).
5. Salin `.env.example` menjadi `.env.local`, isi dari Supabase **Project Settings > API**:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY`.
   Service role key hanya dipakai di server (`src/app/api/admin/users/route.js`); jangan diberi awalan `NEXT_PUBLIC_`.
6. `npm install` lalu `npm run dev`, buka http://localhost:3000 dan masuk sebagai admin.
7. Dari dashboard admin: tambah DUDI, guru, siswa, lalu proses penempatan.

## Halaman

| Peran | Halaman |
|---|---|
| Publik | `/` landing, `/login` |
| Admin | `/admin/dashboard`, `/siswa`, `/guru`, `/dudi`, `/penempatan` (+ `/[id]/surat` surat pengantar cetak), `/monitoring`, `/laporan` (CSV/PDF) |
| Guru | `/guru/dashboard`, `/siswa`, `/jurnal` (setujui/tolak), `/absensi`, `/penilaian` |
| Siswa | `/siswa/dashboard`, `/dudi` (ajukan magang), `/jurnal`, `/absensi` (GPS), `/nilai`, `/profil` |

## Catatan keamanan

- Semua akses data dibatasi **Row Level Security** di database; middleware hanya mengarahkan sesuai peran.
- Validasi lokasi absensi dilakukan di browser (GPS dapat dipalsukan); anggap sebagai pencegahan kecurangan ringan.
- Nama sekolah pada surat pengantar diatur lewat `NEXT_PUBLIC_NAMA_SEKOLAH` dan `NEXT_PUBLIC_ALAMAT_SEKOLAH`.

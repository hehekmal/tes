-- =====================================================================
-- SIMMAS - Sistem Informasi Manajemen Magang Siswa
-- Jalankan seluruh file ini di Supabase Dashboard > SQL Editor > New query
-- =====================================================================
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- TABEL
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'siswa' check (role in ('admin','guru','siswa')),
  nama text not null default '',
  email text,
  no_hp text,
  created_at timestamptz not null default now()
);

create table if not exists public.siswa (
  id uuid primary key references public.profiles(id) on delete cascade,
  nis text unique,
  kelas text,
  jurusan text,
  angkatan text,
  alamat text,
  created_at timestamptz not null default now()
);

create table if not exists public.guru (
  id uuid primary key references public.profiles(id) on delete cascade,
  nip text unique,
  bidang text,
  created_at timestamptz not null default now()
);

create table if not exists public.dudi (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  bidang text,
  alamat text,
  kota text,
  kontak_person text,
  telepon text,
  email text,
  kuota int not null default 1 check (kuota >= 0),
  latitude double precision,
  longitude double precision,
  radius_meter int not null default 200,
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.penempatan (
  id uuid primary key default gen_random_uuid(),
  siswa_id uuid not null references public.siswa(id) on delete cascade,
  dudi_id uuid not null references public.dudi(id) on delete restrict,
  guru_id uuid references public.guru(id) on delete set null,
  status text not null default 'pengajuan' check (status in ('pengajuan','disetujui','ditolak','selesai')),
  tanggal_mulai date,
  tanggal_selesai date,
  angkatan text,
  nomor_surat text,
  catatan text,
  created_at timestamptz not null default now()
);
-- satu siswa hanya boleh punya satu penempatan aktif
create unique index if not exists penempatan_siswa_aktif
  on public.penempatan (siswa_id) where status in ('pengajuan','disetujui');

create table if not exists public.jurnal (
  id uuid primary key default gen_random_uuid(),
  penempatan_id uuid not null references public.penempatan(id) on delete cascade,
  tanggal date not null default current_date,
  kegiatan text not null,
  kendala text,
  status text not null default 'menunggu' check (status in ('menunggu','disetujui','ditolak')),
  catatan_guru text,
  created_at timestamptz not null default now(),
  unique (penempatan_id, tanggal)
);

create table if not exists public.absensi (
  id uuid primary key default gen_random_uuid(),
  penempatan_id uuid not null references public.penempatan(id) on delete cascade,
  tanggal date not null default current_date,
  jam_masuk time,
  jam_keluar time,
  status text not null default 'hadir' check (status in ('hadir','izin','sakit','alpa')),
  keterangan text,
  latitude double precision,
  longitude double precision,
  lokasi_valid boolean,
  created_at timestamptz not null default now(),
  unique (penempatan_id, tanggal)
);

create table if not exists public.penilaian (
  id uuid primary key default gen_random_uuid(),
  penempatan_id uuid not null unique references public.penempatan(id) on delete cascade,
  nilai_teknis int check (nilai_teknis between 0 and 100),
  nilai_sikap int check (nilai_sikap between 0 and 100),
  nilai_disiplin int check (nilai_disiplin between 0 and 100),
  catatan text,
  updated_at timestamptz not null default now()
);

create table if not exists public.notifikasi (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  judul text not null,
  isi text,
  tautan text,
  dibaca boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifikasi_user_idx on public.notifikasi (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- VIEW: jumlah siswa yang sudah diterima per DUDI (dibaca semua pengguna login)
-- ---------------------------------------------------------------------
create or replace view public.dudi_status as
  select d.*,
         (select count(*) from public.penempatan p
           where p.dudi_id = d.id and p.status = 'disetujui')::int as terisi
  from public.dudi d;
revoke all on public.dudi_status from anon;
grant select on public.dudi_status to authenticated;

-- ---------------------------------------------------------------------
-- FUNGSI BANTU (security definer agar tidak rekursif dengan RLS)
-- ---------------------------------------------------------------------
create or replace function public.get_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_siswa_of(pid uuid, aktif boolean default false) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.penempatan
    where id = pid and siswa_id = auth.uid() and (not aktif or status = 'disetujui'))
$$;

create or replace function public.is_guru_of(pid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.penempatan where id = pid and guru_id = auth.uid())
$$;

-- ---------------------------------------------------------------------
-- TRIGGER: profil otomatis saat akun dibuat (selalu 'siswa'; role diatur admin lewat server)
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, nama, email)
  values (new.id, 'siswa', coalesce(new.raw_user_meta_data->>'nama', split_part(new.email,'@',1)), new.email)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- TRIGGER: kuota DUDI tidak boleh terlampaui
create or replace function public.cek_kuota() returns trigger
language plpgsql security definer set search_path = public as $$
declare terisi int; maks int;
begin
  if new.status = 'disetujui' and (tg_op = 'INSERT' or old.status is distinct from 'disetujui') then
    select kuota into maks from public.dudi where id = new.dudi_id;
    select count(*) into terisi from public.penempatan
      where dudi_id = new.dudi_id and status = 'disetujui' and id <> new.id;
    if terisi >= coalesce(maks, 0) then
      raise exception 'Kuota DUDI sudah penuh';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists penempatan_kuota on public.penempatan;
create trigger penempatan_kuota before insert or update on public.penempatan
  for each row execute function public.cek_kuota();

-- TRIGGER: siswa tidak boleh menyetujui jurnalnya sendiri
create or replace function public.jurnal_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.get_role() = 'siswa' then
    new.status := 'menunggu';
    new.catatan_guru := null;
  end if;
  return new;
end $$;
drop trigger if exists jurnal_guard_trg on public.jurnal;
create trigger jurnal_guard_trg before insert or update on public.jurnal
  for each row execute function public.jurnal_guard();

-- TRIGGER: notifikasi otomatis
create or replace function public.notif_jurnal() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_guru uuid; v_siswa uuid; v_nama text;
begin
  select guru_id, siswa_id into v_guru, v_siswa from public.penempatan where id = new.penempatan_id;
  if tg_op = 'INSERT' and v_guru is not null then
    select nama into v_nama from public.profiles where id = v_siswa;
    insert into public.notifikasi (user_id, judul, isi, tautan)
    values (v_guru, 'Jurnal baru', v_nama || ' mengirim jurnal tanggal ' || new.tanggal, '/guru/jurnal');
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status and new.status <> 'menunggu' then
    insert into public.notifikasi (user_id, judul, isi, tautan)
    values (v_siswa, 'Jurnal ' || new.status, 'Jurnal tanggal ' || new.tanggal || ' ' || new.status, '/siswa/jurnal');
  end if;
  return new;
end $$;
drop trigger if exists notif_jurnal_trg on public.jurnal;
create trigger notif_jurnal_trg after insert or update on public.jurnal
  for each row execute function public.notif_jurnal();

create or replace function public.notif_penempatan() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_nama text;
begin
  if tg_op = 'INSERT' and new.status = 'pengajuan' then
    select nama into v_nama from public.profiles where id = new.siswa_id;
    insert into public.notifikasi (user_id, judul, isi, tautan)
    select id, 'Pengajuan magang baru', v_nama || ' mengajukan tempat magang', '/admin/penempatan'
    from public.profiles where role = 'admin';
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.notifikasi (user_id, judul, isi, tautan)
    values (new.siswa_id, 'Pengajuan magang ' || new.status, 'Status penempatan Anda: ' || new.status, '/siswa/dudi');
    if new.status = 'disetujui' and new.guru_id is not null then
      insert into public.notifikasi (user_id, judul, isi, tautan)
      values (new.guru_id, 'Siswa bimbingan baru', 'Anda ditetapkan sebagai pembimbing', '/guru/siswa');
    end if;
  end if;
  return new;
end $$;
drop trigger if exists notif_penempatan_trg on public.penempatan;
create trigger notif_penempatan_trg after insert or update on public.penempatan
  for each row execute function public.notif_penempatan();

-- ---------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.profiles   enable row level security;
alter table public.siswa      enable row level security;
alter table public.guru       enable row level security;
alter table public.dudi       enable row level security;
alter table public.penempatan enable row level security;
alter table public.jurnal     enable row level security;
alter table public.absensi    enable row level security;
alter table public.penilaian  enable row level security;
alter table public.notifikasi enable row level security;

-- profiles
create policy "profiles_select" on public.profiles for select to authenticated
  using (id = auth.uid() or public.get_role() in ('admin','guru') or role in ('guru','admin'));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and role = public.get_role());
create policy "profiles_admin_all" on public.profiles for all to authenticated
  using (public.get_role() = 'admin') with check (public.get_role() = 'admin');

-- siswa
create policy "siswa_select" on public.siswa for select to authenticated
  using (id = auth.uid() or public.get_role() in ('admin','guru'));
create policy "siswa_update_own" on public.siswa for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "siswa_admin_all" on public.siswa for all to authenticated
  using (public.get_role() = 'admin') with check (public.get_role() = 'admin');

-- guru
create policy "guru_select" on public.guru for select to authenticated using (true);
create policy "guru_admin_all" on public.guru for all to authenticated
  using (public.get_role() = 'admin') with check (public.get_role() = 'admin');

-- dudi
create policy "dudi_select" on public.dudi for select to authenticated using (true);
create policy "dudi_admin_all" on public.dudi for all to authenticated
  using (public.get_role() = 'admin') with check (public.get_role() = 'admin');

-- penempatan
create policy "penempatan_admin_all" on public.penempatan for all to authenticated
  using (public.get_role() = 'admin') with check (public.get_role() = 'admin');
create policy "penempatan_guru_select" on public.penempatan for select to authenticated
  using (guru_id = auth.uid());
create policy "penempatan_siswa_select" on public.penempatan for select to authenticated
  using (siswa_id = auth.uid());
create policy "penempatan_siswa_insert" on public.penempatan for insert to authenticated
  with check (siswa_id = auth.uid() and status = 'pengajuan' and guru_id is null and public.get_role() = 'siswa');
create policy "penempatan_siswa_delete" on public.penempatan for delete to authenticated
  using (siswa_id = auth.uid() and status = 'pengajuan');

-- jurnal
create policy "jurnal_admin_all" on public.jurnal for all to authenticated
  using (public.get_role() = 'admin') with check (public.get_role() = 'admin');
create policy "jurnal_guru_select" on public.jurnal for select to authenticated
  using (public.is_guru_of(penempatan_id));
create policy "jurnal_guru_update" on public.jurnal for update to authenticated
  using (public.is_guru_of(penempatan_id)) with check (public.is_guru_of(penempatan_id));
create policy "jurnal_siswa_select" on public.jurnal for select to authenticated
  using (public.is_siswa_of(penempatan_id));
create policy "jurnal_siswa_insert" on public.jurnal for insert to authenticated
  with check (public.is_siswa_of(penempatan_id, true));
create policy "jurnal_siswa_update" on public.jurnal for update to authenticated
  using (public.is_siswa_of(penempatan_id, true) and status <> 'disetujui')
  with check (public.is_siswa_of(penempatan_id, true));
create policy "jurnal_siswa_delete" on public.jurnal for delete to authenticated
  using (public.is_siswa_of(penempatan_id) and status <> 'disetujui');

-- absensi
create policy "absensi_admin_all" on public.absensi for all to authenticated
  using (public.get_role() = 'admin') with check (public.get_role() = 'admin');
create policy "absensi_guru_select" on public.absensi for select to authenticated
  using (public.is_guru_of(penempatan_id));
create policy "absensi_siswa_select" on public.absensi for select to authenticated
  using (public.is_siswa_of(penempatan_id));
create policy "absensi_siswa_insert" on public.absensi for insert to authenticated
  with check (public.is_siswa_of(penempatan_id, true));
create policy "absensi_siswa_update" on public.absensi for update to authenticated
  using (public.is_siswa_of(penempatan_id, true)) with check (public.is_siswa_of(penempatan_id, true));

-- penilaian
create policy "penilaian_admin_all" on public.penilaian for all to authenticated
  using (public.get_role() = 'admin') with check (public.get_role() = 'admin');
create policy "penilaian_guru_all" on public.penilaian for all to authenticated
  using (public.is_guru_of(penempatan_id)) with check (public.is_guru_of(penempatan_id));
create policy "penilaian_siswa_select" on public.penilaian for select to authenticated
  using (public.is_siswa_of(penempatan_id));

-- notifikasi
create policy "notifikasi_own_select" on public.notifikasi for select to authenticated using (user_id = auth.uid());
create policy "notifikasi_own_update" on public.notifikasi for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifikasi_own_delete" on public.notifikasi for delete to authenticated using (user_id = auth.uid());

-- Realtime untuk notifikasi
alter publication supabase_realtime add table public.notifikasi;
-- =====================================================================
-- Kolom password (hash bcrypt) pada tabel profiles
-- Aman dijalankan berulang kali. Untuk database yang sudah ada, jalankan file ini sekali.
-- =====================================================================
alter table public.profiles add column if not exists password_hash text;

-- Isi hash untuk akun yang sudah ada (diambil dari tabel login Supabase Auth)
update public.profiles p
   set password_hash = u.encrypted_password
  from auth.users u
 where u.id = p.id;

-- Akun baru: salin hash saat profil dibuat
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, nama, email, password_hash)
  values (new.id, 'siswa', coalesce(new.raw_user_meta_data->>'nama', split_part(new.email,'@',1)), new.email, new.encrypted_password)
  on conflict (id) do update set password_hash = excluded.password_hash;
  return new;
end $$;

-- Password/email diganti: profiles ikut berubah otomatis
create or replace function public.sync_credentials() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles
     set password_hash = new.encrypted_password, email = new.email
   where id = new.id;
  return new;
end $$;
drop trigger if exists on_auth_user_credentials_sync on auth.users;
create trigger on_auth_user_credentials_sync
  after update of encrypted_password, email on auth.users
  for each row execute function public.sync_credentials();

-- Hash TIDAK boleh terbaca dari browser: batasi hak akses per kolom
revoke select, update on public.profiles from anon, authenticated;
grant select (id, role, nama, email, no_hp, created_at) on public.profiles to authenticated;
grant update (nama, no_hp) on public.profiles to authenticated;

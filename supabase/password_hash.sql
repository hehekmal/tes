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

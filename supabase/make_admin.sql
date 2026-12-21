-- Setelah membuat akun pertama di Authentication > Users, jadikan sebagai admin:
update public.profiles set role = 'admin', nama = 'Administrator' where email = 'GANTI_DENGAN_EMAIL_ANDA';

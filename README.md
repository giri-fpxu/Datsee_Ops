# datsee ops
1. Coba lokal: buka `index.html` lewat server statis (mis. `python3 -m http.server`). Tanpa konfigurasi, aplikasi jalan di mode lokal.
2. Database bersama (Supabase): buat project, jalankan `db/schema.sql`, lalu isi `js/config.js` dengan Project URL dan anon key.
3. Auth: matikan "Allow new users to sign up", undang 5 co-founder lewat email, aktifkan MFA (TOTP).
4. Deploy: unggah seluruh folder ke Cloudflare Pages (tanpa build). Jangan pernah memasukkan service_role key ke folder ini.

## Verifikasi 2 langkah (MFA) wajib
- Jalankan `db/005_mfa.sql` (sudah termasuk di `schema.sql` untuk instalasi baru). Ini memaksa MFA di database, bukan hanya di tampilan.
- Di Supabase, pastikan MFA TOTP aktif (Authentication, bagian Multi-Factor).
- Anggota baru: buat akun di Authentication > Users (Auto Confirm), matikan pendaftaran umum. Saat login pertama, aplikasi menampilkan QR untuk didaftarkan ke aplikasi authenticator.
- HP hilang: hapus factor orang tersebut di Authentication > Users (menu pengguna > MFA), lalu orang itu mendaftar ulang saat login berikutnya. Tidak ada kode pemulihan otomatis.

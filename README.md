# Ruang Asa

Portal Next.js untuk mencari beasiswa, membaca overview, memakai kamus, menyusun peta jalan, dan mengelola akun opsional.

## Menjalankan aplikasi

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Build produksi: `npm run build`, lalu `npm run start`.

## Supabase Auth dan database

1. Buat proyek di [Supabase](https://supabase.com/).
2. Jalankan seluruh isi `schema.sql` di **Dashboard → SQL Editor → New query**.
3. Di **Authentication → Providers**, aktifkan Email dan konfirmasi email. Tambahkan URL lokal `http://localhost:3000/auth/callback` serta URL produksi ke daftar redirect yang diizinkan.
4. Salin `.env.example` menjadi `.env.local`, lalu isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` dari **Project Settings → API**. Gunakan hanya anon/publishable key; jangan pernah menaruh service role key di aplikasi.
5. Mulai ulang `npm run dev`.

Login dan pendaftaran ada di `/masuk`; pengaturan profil ada di `/profil`. Akun opsional: direktori, kamus, checklist, dan peta jalan tetap dapat dipakai secara lokal. SDK memakai paket Supabase yang sudah digunakan proyek bersama `@supabase/ssr`, sehingga sesi berbagi cookie dengan server Next.js; token tidak disimpan dalam storage buatan aplikasi.

Untuk menguji isolasi, buat dua akun dengan alamat email berbeda. Centang dokumen dan buat peta jalan di akun pertama, lalu masuk dengan akun kedua: progres akun pertama tidak boleh terlihat. Masuk lagi dengan akun pertama untuk memastikan cloud mengembalikan progres. Untuk menguji balapan booking, dua akun harus memilih mentor dan slot identik; kendala unik database hanya mengizinkan satu booking.

**Jadwal mentor belum tersedia.** Slot tidak dibuat-buat; tambahkan jadwal yang sudah dikonfirmasi di `src/lib/mentor-slots.ts`. Booking dan slot terisi memakai tabel serta kebijakan dalam `schema.sql`.

Profil, progres cloud, dan booking dapat dihapus di `/profil`. Akun autentikasi Supabase sendiri tidak dihapus dari browser: untuk menghapusnya, tambahkan Supabase Edge Function terverifikasi yang memeriksa identitas pemanggil lalu memakai service role hanya di server, atau hapus akun lewat Supabase Dashboard. Jangan memindahkan service role key ke variabel `NEXT_PUBLIC_*`.

## Data dan pengembangan

Katalog peluang dan metadata berkas ada di `src/lib/scholarships.ts`. `d` adalah perkiraan hari kerja pengurusan berkas; `dl` hanyalah tanggal awal dan harus diverifikasi pada sumber resmi. Peta jalan, checklist, filter, dan progres lokal tersimpan di `localStorage` dengan kunci `ruang-asa-progress`; saat login, perubahan disinkronkan ke `user_state`.

Chatbot beranda memakai aturan dan katalog lokal, tanpa API AI atau informasi pendaftaran real-time. Aplikasi tidak menyimpan atau mengunggah dokumen pribadi.
# Ruang-Asa

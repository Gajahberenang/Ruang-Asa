# Ruang Asa

**Ruang Asa** adalah platform bantuan akses pendidikan yang dirancang untuk membantu pelajar dan mahasiswa Indonesia menemukan peluang beasiswa, memahami persyaratan, dan menyusun langkah persiapan yang terarah.

Dibangun sebagai aplikasi web yang mudah digunakan dan aksesibel, Ruang Asa menggabungkan direktori beasiswa, kamus istilah pendidikan, peta jalan persiapan, chatbot bantuan, serta pendampingan mentor dalam satu pengalaman terintegrasi.

## Tentang Website

Perjalanan mencari beasiswa sering kali rumit: informasi tersebar, persyaratan beragam, dan tenggat waktu mudah terlewat. Ruang Asa membantu pengguna mengubah proses tersebut menjadi daftar tindakan yang lebih jelas.

Pengguna dapat:

- Menjelajahi peluang beasiswa dan memahami bidang, tingkat pendidikan, serta persyaratannya.
- Membaca ringkasan detail setiap beasiswa dan mengunjungi sumber resmi.
- Mencari arti istilah yang umum digunakan dalam proses pendaftaran beasiswa.
- Membuat peta jalan persiapan berdasarkan kebutuhan dokumen dan tahapan proses.
- Melacak progres checklist secara lokal atau melalui akun.
- Meminta bantuan kepada chatbot berbasis aturan dari katalog beasiswa internal.
- Melihat informasi dan jadwal mentor yang tersedia untuk melakukan booking.
- Mengelola profil, data progres, serta booking dari halaman akun.

## Fitur Utama

### Direktori Beasiswa
Menampilkan katalog peluang beserta kategori, tingkat pendidikan, durasi, manfaat, tenggat waktu, dan tautan ke sumber resmi.

### Pencarian dan Penyaringan
Mempermudah pencarian beasiswa berdasarkan kata kunci serta filter pendidikan dan bidang studi.

### Kamus Beasiswa
Menjelaskan istilah seperti IPK, CV, essay, LoA, transcript, dan persyaratan administrasi lainnya dalam bahasa yang mudah dipahami.

### Peta Jalan Persiapan
Menyusun checklist dokumen dan langkah persiapan berdasarkan beasiswa yang dipilih. Pengguna dapat mencentang item yang telah selesai dan memantau progresnya.

### Chatbot Bantuan
Membantu pengguna menelusuri beasiswa atau menjawab pertanyaan umum dengan aturan lokal dan katalog internal, tanpa mengandalkan API AI eksternal.

### Akun dan Sinkronisasi
Akun bersifat opsional. Fitur katalog, kamus, dan peta jalan tetap dapat digunakan secara lokal. Setelah masuk, profil dan progres dapat disimpan melalui Supabase agar tersedia lintas perangkat.

### Booking Mentor
Menampilkan jadwal mentor yang telah dikonfirmasi dan membatasi satu pengguna untuk satu booking pada slot yang sama.

### Fitur Aksesibilitas
Menyediakan kontrol tampilan yang mendukung pengalaman penggunaan yang lebih nyaman dan inklusif.

## Teknologi

- **Next.js** untuk aplikasi web dan rendering halaman.
- **React** dan **TypeScript** untuk antarmuka interaktif yang aman secara tipe.
- **CSS** untuk desain responsif dan sistem tampilan aksesibel.
- **Supabase** untuk autentikasi, penyimpanan progres, profil, dan booking mentor.
- **PostgreSQL** melalui tabel serta kebijakan akses yang didefinisikan dalam `schema.sql`.

## Menjalankan Website

Persyaratan: Node.js dan npm.

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

Untuk membuat build produksi:

```bash
npm run build
npm run start
```

## Konfigurasi Supabase

1. Buat proyek di [Supabase](https://supabase.com/).
2. Jalankan seluruh isi `schema.sql` pada **Dashboard → SQL Editor → New query**.
3. Pada pengaturan **Authentication**, aktifkan provider Email dan konfirmasi email.
4. Tambahkan URL callback lokal `http://localhost:3000/auth/callback` dan URL produksi ke daftar redirect yang diizinkan.
5. Salin `.env.example` menjadi `.env.local`, lalu isi:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

`SUPABASE_ANON_KEY` lama juga masih didukung. Gunakan hanya publishable/anon key pada aplikasi browser; jangan pernah menaruh `SUPABASE_SECRET_KEY` atau service role key di kode maupun variabel `NEXT_PUBLIC_*`. `@supabase/server` dan JWKS URL tidak diperlukan untuk pengiriman email verifikasi dari alur pendaftaran ini.

Jika email verifikasi tidak sampai, periksa folder spam, status konfirmasi Email, URL redirect, dan template email pada pengaturan Auth. Untuk pengiriman yang andal, atur SMTP khusus dan alamat pengirim yang sudah diverifikasi di pengaturan SMTP Supabase; email dikirim oleh layanan Auth Supabase, bukan oleh package server aplikasi.

## Struktur Informasi

- `src/app` berisi halaman, komponen aplikasi, dan route Next.js.
- `src/lib/scholarships.ts` berisi katalog peluang dan metadata beasiswa.
- `src/lib/roadmap.ts` berisi data peta jalan persiapan.
- `src/lib/mentor-slots.ts` berisi jadwal mentor yang dikonfirmasi.
- `src/lib/supabase` berisi konfigurasi dan integrasi Supabase.
- `schema.sql` berisi tabel, relasi, kebijakan akses, dan batasan database.

Perkiraan waktu persiapan dalam katalog bukan jaminan tenggat resmi. Tanggal dan persyaratan beasiswa harus selalu diverifikasi pada situs penyelenggara.

## Penyimpanan dan Privasi

Sebelum masuk, progres disimpan pada `localStorage` perangkat dengan kunci `ruang-asa-progress`. Setelah pengguna autentikasi, perubahan dapat disinkronkan ke tabel `user_state`.

Aplikasi tidak menyimpan atau mengunggah dokumen pribadi. Informasi keuangan, akun, dan profil hanya diproses sesuai fitur yang telah disediakan. Chatbot juga memakai aturan lokal dan tidak terhubung ke layanan AI real-time.
# Ruang-Asa

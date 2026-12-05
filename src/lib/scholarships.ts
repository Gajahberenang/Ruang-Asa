export type Scholarship = {
  id: string;
  title: string;
  provider: string;
  description: string;
  fields: string[];
  level: string;
  keywords: string[];
  sourceUrl: string;
  dl: string;
  docs: ScholarshipDocument[];
};

export type ScholarshipDocument = {
  n: string;
  d: number;
  tip: string;
};

export const scholarships: Scholarship[] = [
  {
    id: "kip-kuliah",
    title: "KIP Kuliah",
    provider: "Pusat Layanan Pembiayaan Pendidikan",
    description:
      "Bantuan pendidikan tinggi bagi calon mahasiswa dan mahasiswa yang memenuhi syarat akademik serta ekonomi.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "Perguruan tinggi",
    keywords: ["bantuan biaya", "kurang mampu", "kuliah", "calon mahasiswa"],
    sourceUrl: "https://kip-kuliah.kemdiktisaintek.go.id/",
    dl: "2027-08-31",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Siapkan salinan yang jelas dan pastikan data keluarga terbaca." },
      { n: "SKTM", d: 5, tip: "Urus di RT/RW, lalu kelurahan; tanyakan dokumen pendukung yang perlu dibawa." },
      { n: "Transkrip atau rapor", d: 2, tip: "Unduh atau minta salinan resmi dari sekolah atau kampus." },
      { n: "Esai motivasi", d: 6, tip: "Jelaskan tujuan kuliah dan rencana kontribusimu dengan contoh nyata." },
    ],
  },
  {
    id: "baznas-cendekia",
    title: "Beasiswa Cendekia BAZNAS",
    provider: "BAZNAS",
    description:
      "Program bantuan pendidikan dan pembinaan mahasiswa. Persyaratan dan kampus mitra mengikuti pengumuman resmi terbaru.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S1",
    keywords: ["bantuan biaya", "organisasi", "sosial", "kepemimpinan"],
    sourceUrl: "https://beasiswa.baznas.go.id/",
    dl: "2027-07-15",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Pastikan alamat dan nama sesuai dengan formulir pendaftaran." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Ajukan ke bagian akademik dan tanyakan apakah perlu tanda tangan basah." },
      { n: "Transkrip nilai", d: 2, tip: "Minta transkrip terbaru yang sudah dilegalisasi bila diminta." },
      { n: "Esai motivasi", d: 6, tip: "Ceritakan dampak yang ingin kamu buat dengan bahasa yang jujur dan spesifik." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Hubungi dosen lebih awal dan kirim ringkasan prestasi serta tujuanmu." },
    ],
  },
  {
    id: "bank-indonesia",
    title: "Beasiswa Bank Indonesia",
    provider: "Bank Indonesia",
    description:
      "Dukungan pendidikan dan pengembangan diri untuk mahasiswa di perguruan tinggi mitra.",
    fields: ["Ekonomi dan Bisnis", "Sains dan Teknologi"],
    level: "S1",
    keywords: ["ekonomi", "manajemen", "akuntansi", "GenBI"],
    sourceUrl: "https://www.generasibaruindonesia.com/beasiswa",
    dl: "2027-06-30",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Pindai dokumen dengan pencahayaan baik dan simpan sebagai PDF." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Minta surat dari akademik yang mencantumkan semester berjalan." },
      { n: "Transkrip nilai", d: 2, tip: "Pastikan nilai dan identitas pada transkrip mudah dibaca." },
      { n: "CV", d: 2, tip: "Tuliskan pengalaman organisasi dan capaian yang paling relevan." },
      { n: "Esai motivasi", d: 6, tip: "Hubungkan alasan mendaftar dengan kontribusi yang ingin kamu lakukan." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Sampaikan tenggat dan panduan program kepada pemberi rekomendasi." },
    ],
  },
  {
    id: "djarum-plus",
    title: "Djarum Beasiswa Plus",
    provider: "Djarum Foundation",
    description:
      "Bantuan dana pendidikan dan kegiatan pengembangan diri bagi mahasiswa yang lolos seleksi.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S1",
    keywords: ["prestasi", "pengembangan diri", "kepemimpinan"],
    sourceUrl: "https://www.djarumbeasiswaplus.org/",
    dl: "2027-04-30",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Siapkan salinan digital yang tidak terpotong." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Ajukan ke akademik beberapa hari sebelum jadwal unggah." },
      { n: "Transkrip nilai", d: 2, tip: "Gunakan transkrip terbaru dan cek format yang diminta." },
      { n: "CV", d: 2, tip: "Pilih pengalaman yang menunjukkan inisiatif dan kerja sama." },
      { n: "Esai motivasi", d: 6, tip: "Tulis draf lebih awal lalu sisihkan waktu untuk revisi." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Minta persetujuan dosen sebelum mengirimkan formulir rekomendasi." },
    ],
  },
  {
    id: "beasiswa-unggulan",
    title: "Beasiswa Unggulan",
    provider: "Kementerian Pendidikan",
    description:
      "Program bantuan pendidikan untuk peserta yang memenuhi ketentuan pada periode pendaftaran berjalan.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S1, S2, atau S3",
    keywords: ["prestasi", "akademik", "pendidikan"],
    sourceUrl: "https://beasiswaunggulan.kemendikdasmen.go.id/",
    dl: "2027-07-31",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Cek kecocokan nama pada dokumen dengan identitas akademik." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Minta surat resmi yang masih berlaku pada periode seleksi." },
      { n: "Transkrip nilai", d: 2, tip: "Pastikan indeks prestasi dan semester terbaru sudah tercantum." },
      { n: "Esai motivasi", d: 6, tip: "Jelaskan tujuan studi, alasan memilih bidang, dan rencana kontribusi." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Berikan draf informasi program agar rekomendasi lebih terarah." },
    ],
  },
  {
    id: "lpdp",
    title: "Beasiswa LPDP",
    provider: "Lembaga Pengelola Dana Pendidikan",
    description:
      "Pendanaan studi lanjut di dalam atau luar negeri. Jalur, jenjang, dan ketentuan diumumkan melalui laman resmi.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S2 atau S3",
    keywords: ["pascasarjana", "studi lanjut", "kepemimpinan"],
    sourceUrl: "https://lpdp.kemenkeu.go.id/beasiswa/pendaftaran-beasiswa/",
    dl: "2027-03-31",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Pastikan pindaiannya utuh, tajam, dan sesuai batas ukuran berkas." },
      { n: "Transkrip nilai", d: 2, tip: "Siapkan transkrip resmi dan terjemahan jika memang disyaratkan." },
      { n: "CV", d: 2, tip: "Susun pengalaman, prestasi, dan kegiatan secara ringkas dan kronologis." },
      { n: "Esai motivasi dan rencana studi", d: 8, tip: "Cocokkan tujuan studi dengan rencana kontribusi yang terukur." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Hubungi pemberi rekomendasi jauh sebelum formulir ditutup." },
      { n: "Sertifikat bahasa", d: 10, tip: "Periksa masa berlaku dan pesan jadwal tes jika skor perlu diperbarui." },
    ],
  },
  {
    id: "bib",
    title: "Beasiswa Indonesia Bangkit",
    provider: "Kementerian Agama",
    description:
      "Program beasiswa pendidikan yang dikelola Kementerian Agama bersama LPDP. Cek jenis program dan sasaran penerima terbaru.",
    fields: ["Pendidikan", "Sosial dan Hukum", "Terbuka untuk semua jurusan"],
    level: "Beragam jenjang",
    keywords: ["Kementerian Agama", "studi lanjut", "pendidikan"],
    sourceUrl: "https://beasiswa.kemenag.go.id/",
    dl: "2027-05-31",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Siapkan berkas keluarga sesuai format dan ukuran yang diminta." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Minta surat akademik yang mencantumkan jenjang dan program studi." },
      { n: "Transkrip nilai", d: 2, tip: "Gunakan salinan resmi dan periksa kembali nilai yang tercantum." },
      { n: "CV", d: 2, tip: "Tonjolkan pengalaman yang terkait dengan program yang dipilih." },
      { n: "Esai motivasi", d: 6, tip: "Tulis alasan memilih program dan dampak yang ingin dicapai." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Kirimkan panduan dan tenggat resmi kepada pemberi rekomendasi." },
    ],
  },
  {
    id: "bpi",
    title: "Beasiswa Pendidikan Indonesia",
    provider: "Kementerian Pendidikan",
    description:
      "Informasi beasiswa pendidikan untuk beberapa sasaran dan jenjang sesuai program yang sedang diumumkan.",
    fields: ["Pendidikan", "Terbuka untuk semua jurusan"],
    level: "Beragam jenjang",
    keywords: ["pendidikan", "guru", "studi lanjut"],
    sourceUrl: "https://beasiswa.kemendikdasmen.go.id/",
    dl: "2027-06-15",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Periksa kesesuaian data sebelum mengunggah." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Minta surat terbaru dari bagian akademik." },
      { n: "Transkrip nilai", d: 2, tip: "Siapkan salinan resmi dengan identitas yang terbaca." },
      { n: "CV", d: 2, tip: "Susun pengalaman pendidikan dan kegiatan relevan dengan jelas." },
      { n: "Esai motivasi", d: 6, tip: "Hubungkan pengalamanmu dengan tujuan program beasiswa." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Ajukan permintaan lebih awal dan sertakan ringkasan kebutuhan." },
    ],
  },
  {
    id: "kse",
    title: "Beasiswa Karya Salemba Empat",
    provider: "Yayasan Karya Salemba Empat",
    description:
      "Bantuan pendidikan dan program pengembangan bagi mahasiswa di perguruan tinggi mitra.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S1",
    keywords: ["bantuan biaya", "mahasiswa", "pengembangan diri"],
    sourceUrl: "https://kse.or.id/beasiswa/",
    dl: "2027-04-15",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Simpan salinan dalam format yang mudah diunggah." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Ajukan surat aktif kuliah ke bagian akademik." },
      { n: "Transkrip nilai", d: 2, tip: "Gunakan dokumen terbaru dan cek semua halaman." },
      { n: "CV", d: 2, tip: "Cantumkan pengalaman organisasi dan kegiatan sosial yang relevan." },
      { n: "Esai motivasi", d: 6, tip: "Ceritakan kebutuhan dan tujuan pendidikan secara konkret." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Berikan pemberi rekomendasi waktu yang cukup untuk menulis." },
    ],
  },
  {
    id: "teladan",
    title: "Program TELADAN",
    provider: "Tanoto Foundation",
    description:
      "Program pengembangan kepemimpinan untuk mahasiswa di perguruan tinggi mitra. Periksa kampus dan angkatan yang memenuhi syarat.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S1",
    keywords: ["kepemimpinan", "pengembangan diri", "kampus mitra"],
    sourceUrl: "https://www.tanotofoundation.org/id/teladan/",
    dl: "2027-03-15",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Pastikan identitas sesuai dengan data kampus." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Minta surat aktif kuliah dari bagian akademik." },
      { n: "Transkrip nilai", d: 2, tip: "Periksa kembali semester dan nilai pada dokumen resmi." },
      { n: "CV", d: 2, tip: "Pilih pengalaman yang menunjukkan kepemimpinan dan inisiatif." },
      { n: "Esai motivasi", d: 6, tip: "Berikan contoh kepemimpinan dan pelajaran yang kamu ambil." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Sampaikan tujuan program dan tenggat kepada dosen." },
    ],
  },
  {
    id: "sobat-bumi",
    title: "Beasiswa Sobat Bumi",
    provider: "Pertamina Foundation",
    description:
      "Program beasiswa dan kegiatan kontribusi lingkungan. Informasi seleksi mengikuti pengumuman resmi.",
    fields: ["Pertanian dan Lingkungan", "Terbuka untuk semua jurusan"],
    level: "S1",
    keywords: ["lingkungan", "energi", "aksi sosial", "keberlanjutan"],
    sourceUrl: "https://beasiswa.pertaminafoundation.org/",
    dl: "2027-05-15",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Pastikan semua sisi dokumen terlihat jelas." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Ajukan surat resmi yang masih berlaku." },
      { n: "Transkrip nilai", d: 2, tip: "Siapkan salinan terbaru dari layanan akademik." },
      { n: "CV", d: 2, tip: "Masukkan kegiatan lingkungan atau sosial yang pernah kamu lakukan." },
      { n: "Esai motivasi", d: 6, tip: "Uraikan masalah lingkungan yang ingin kamu bantu atasi." },
      { n: "Surat rekomendasi dosen", d: 7, tip: "Kirimkan informasi program agar rekomendasi lebih sesuai." },
    ],
  },
  {
    id: "paragon-scholarship-program",
    title: "Paragon Scholarship Program",
    provider: "ParagonCorp",
    description:
      "Program beasiswa untuk mahasiswa yang diumumkan melalui kanal ParagonCorp. Jenjang, kampus sasaran, manfaat, dan periode mengikuti pengumuman resmi terbaru.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "Mahasiswa (cek pengumuman)",
    keywords: ["Paragon", "bantuan pendidikan", "mahasiswa"],
    sourceUrl: "https://linktr.ee/ParagonCorpScholarshipProgram",
    dl: "2027-05-30",
    docs: [
      { n: "KTP dan KK", d: 1, tip: "Siapkan salinan digital yang jelas dan tidak terpotong." },
      { n: "Surat keterangan aktif kuliah", d: 3, tip: "Minta surat akademik terbaru sebelum periode pengumpulan." },
      { n: "Transkrip nilai", d: 2, tip: "Cek kesesuaian nama dan nomor induk pada transkrip." },
      { n: "CV", d: 2, tip: "Pilih pengalaman dan capaian yang paling relevan dengan program." },
      { n: "Esai motivasi", d: 6, tip: "Jelaskan alasan mendaftar dan tujuan yang ingin kamu capai." },
    ],
  },
  {
    id: "chevening",
    title: "Chevening Scholarships",
    provider: "Pemerintah Inggris",
    description:
      "Beasiswa penuh untuk program magister satu tahun di Inggris. Ketentuan penerima dan cakupan pendanaan mengikuti panduan Chevening terbaru.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S2",
    keywords: ["Inggris", "UK", "magister", "luar negeri"],
    sourceUrl: "https://www.chevening.org/scholarships/",
    dl: "2027-11-05",
    docs: [
      { n: "KTP dan paspor", d: 5, tip: "Periksa masa berlaku paspor dan mulai urus jika perlu diperpanjang." },
      { n: "CV", d: 2, tip: "Rangkum pengalaman kerja dan kepemimpinan sesuai panduan resmi." },
      { n: "Esai motivasi", d: 10, tip: "Siapkan contoh konkret untuk setiap kompetensi yang diminta." },
      { n: "Surat rekomendasi", d: 7, tip: "Pilih pemberi rekomendasi yang mengenal rekam jejakmu dengan baik." },
      { n: "Pilihan universitas", d: 10, tip: "Riset program studi dan syarat universitas sebelum memilih." },
      { n: "Sertifikat bahasa", d: 10, tip: "Periksa persyaratan bahasa setiap universitas tujuan." },
    ],
  },
  {
    id: "australia-awards",
    title: "Australia Awards Scholarships",
    provider: "Pemerintah Australia",
    description:
      "Beasiswa studi pascasarjana di Australia bagi warga Indonesia. Bidang, syarat, dan periode pendaftaran mengikuti panduan program terbaru.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "Pascasarjana",
    keywords: ["Australia", "studi lanjut", "luar negeri"],
    sourceUrl: "https://www.australiaawardsindonesia.org/",
    dl: "2027-04-30",
    docs: [
      { n: "KTP dan paspor", d: 5, tip: "Periksa masa berlaku paspor dan jadwalkan perpanjangan lebih awal." },
      { n: "Transkrip dan ijazah", d: 5, tip: "Siapkan terjemahan resmi jika diwajibkan oleh panduan." },
      { n: "CV", d: 2, tip: "Tulis pengalaman profesional dan kontribusi secara terukur." },
      { n: "Esai motivasi dan rencana studi", d: 10, tip: "Hubungkan studi yang dipilih dengan kebutuhan pembangunan." },
      { n: "Surat rekomendasi", d: 7, tip: "Minta rekomendasi dari orang yang memahami rencana studimu." },
      { n: "Sertifikat bahasa", d: 10, tip: "Cek skor minimum dan masa berlaku tes pada panduan resmi." },
    ],
  },
  {
    id: "fulbright",
    title: "Fulbright Scholarships",
    provider: "AMINEF",
    description:
      "Beasiswa bagi warga Indonesia untuk studi pascasarjana di universitas Amerika Serikat. Persyaratan dan cakupan berbeda menurut program.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S2 atau S3",
    keywords: ["Amerika Serikat", "magister", "doktor", "luar negeri"],
    sourceUrl:
      "https://www.aminef.or.id/grants-for-indonesians/fulbright-programs/scholarship/",
    dl: "2027-02-15",
    docs: [
      { n: "KTP dan paspor", d: 5, tip: "Pastikan data identitas konsisten di semua formulir." },
      { n: "Transkrip dan ijazah", d: 5, tip: "Siapkan salinan resmi dan terjemahan sesuai panduan." },
      { n: "CV", d: 2, tip: "Pilih pengalaman yang mendukung bidang studi tujuan." },
      { n: "Esai motivasi dan tujuan studi", d: 10, tip: "Mulai draf lebih awal dan minta masukan sebelum final." },
      { n: "Surat rekomendasi", d: 7, tip: "Berikan informasi program dan tenggat kepada pemberi rekomendasi." },
      { n: "Sertifikat bahasa", d: 10, tip: "Periksa ketentuan skor terbaru dan pesan tes lebih awal." },
    ],
  },
  {
    id: "erasmus-mundus",
    title: "Erasmus Mundus Joint Masters",
    provider: "Uni Eropa",
    description:
      "Program magister yang diselenggarakan bersama oleh konsorsium universitas lintas negara. Sejumlah program menyediakan beasiswa dengan ketentuan masing-masing.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "S2",
    keywords: ["Eropa", "magister", "lintas negara", "luar negeri"],
    sourceUrl:
      "https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters",
    dl: "2027-01-15",
    docs: [
      { n: "KTP dan paspor", d: 5, tip: "Pastikan paspor masih berlaku untuk masa studi yang direncanakan." },
      { n: "Transkrip dan ijazah", d: 5, tip: "Periksa persyaratan terjemahan dan format setiap program." },
      { n: "CV", d: 2, tip: "Sesuaikan CV dengan konsorsium dan bidang yang dipilih." },
      { n: "Esai motivasi", d: 8, tip: "Tunjukkan alasan memilih konsorsium dan urutan universitas." },
      { n: "Surat rekomendasi", d: 7, tip: "Minta surat dari pemberi rekomendasi yang memahami kemampuan akademikmu." },
      { n: "Sertifikat bahasa", d: 10, tip: "Cek jenis tes dan skor yang diterima oleh program tujuan." },
    ],
  },
  {
    id: "daad",
    title: "Beasiswa DAAD",
    provider: "German Academic Exchange Service",
    description:
      "Beragam program pendanaan studi dan riset di Jerman. Jenjang, bidang, dan persyaratan ditentukan oleh masing-masing program.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "Beragam jenjang",
    keywords: ["Jerman", "studi lanjut", "riset", "luar negeri"],
    sourceUrl: "https://www.daad.de/en/study-and-research-in-germany/scholarships/",
    dl: "2027-10-31",
    docs: [
      { n: "KTP dan paspor", d: 5, tip: "Cek masa berlaku paspor dan ejaan nama di semua berkas." },
      { n: "Transkrip dan ijazah", d: 5, tip: "Siapkan terjemahan resmi sesuai bahasa yang diminta." },
      { n: "CV", d: 2, tip: "Susun riwayat pendidikan dan pengalaman secara kronologis." },
      { n: "Esai motivasi dan rencana studi", d: 10, tip: "Sesuaikan tujuan studi dengan program DAAD yang dipilih." },
      { n: "Surat rekomendasi", d: 7, tip: "Pastikan pemberi rekomendasi mengetahui format dan tenggat program." },
      { n: "Sertifikat bahasa", d: 10, tip: "Cek bahasa pengantar dan bukti kemampuan yang diterima." },
    ],
  },
  {
    id: "mext",
    title: "Beasiswa Pemerintah Jepang (MEXT)",
    provider: "Kementerian Pendidikan Jepang",
    description:
      "Beasiswa pemerintah Jepang untuk beberapa jalur pendidikan. Jenjang, bidang, dan proses seleksi bergantung pada kategori yang dibuka.",
    fields: ["Terbuka untuk semua jurusan"],
    level: "Beragam jenjang",
    keywords: ["Jepang", "MEXT", "studi luar negeri"],
    sourceUrl:
      "https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/",
    dl: "2027-05-20",
    docs: [
      { n: "KTP dan paspor", d: 5, tip: "Pastikan identitas pada paspor sama dengan formulir pendaftaran." },
      { n: "Transkrip dan ijazah", d: 5, tip: "Siapkan salinan resmi serta terjemahan sesuai panduan." },
      { n: "CV", d: 2, tip: "Cantumkan pendidikan, prestasi, dan kegiatan secara ringkas." },
      { n: "Esai motivasi dan rencana studi", d: 8, tip: "Jelaskan alasan memilih Jepang serta rencana setelah studi." },
      { n: "Surat rekomendasi", d: 7, tip: "Minta rekomendasi lebih awal dari guru atau dosen yang mengenalmu." },
      { n: "Sertifikat bahasa", d: 10, tip: "Periksa apakah jalur pilihanmu meminta bukti bahasa tertentu." },
    ],
  },
];

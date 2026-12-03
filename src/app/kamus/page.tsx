import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import GlossarySearch from "./glossary-search";
import AccountMenu from "@/app/account-menu";
import AccessibilityControls from "@/app/accessibility-controls";

export const metadata: Metadata = {
  title: "Kamus Beasiswa — Ruang Asa",
  description:
    "Cari arti istilah yang sering muncul dalam informasi dan pendaftaran beasiswa.",
};

const terms = [
  {
    title: "Beasiswa Afirmasi",
    category: "Program beasiswa",
    definition:
      "Bantuan pendidikan yang ditujukan untuk kelompok atau wilayah tertentu agar akses pendidikan lebih terbuka. Sasaran dan syaratnya berbeda pada setiap program.",
  },
  {
    title: "DTKS",
    category: "Bantuan sosial",
    definition:
      "Data sosial ekonomi yang digunakan pemerintah sebagai salah satu rujukan untuk program bantuan. Nama, cakupan, dan penggunaannya dapat berubah; periksa ketentuan resmi terbaru.",
  },
  {
    title: "Esai Motivasi",
    category: "Berkas pendaftaran",
    definition:
      "Tulisan yang menjelaskan tujuan pendidikan, alasan memilih program, pengalaman yang relevan, dan rencana kontribusi setelah menerima beasiswa.",
  },
  {
    title: "IPK",
    category: "Akademik",
    definition:
      "Indeks Prestasi Kumulatif, yaitu ringkasan nilai akademik dari beberapa semester. Batas IPK untuk beasiswa ditentukan oleh penyelenggara.",
  },
  {
    title: "KIP Kuliah",
    category: "Bantuan pendidikan",
    definition:
      "Program bantuan biaya pendidikan tinggi bagi calon mahasiswa yang memenuhi persyaratan. Ketentuan penerima dan pendaftarannya mengikuti informasi resmi terbaru.",
  },
  {
    title: "P3KE",
    category: "Bantuan sosial",
    definition:
      "Data pensasaran percepatan penghapusan kemiskinan ekstrem. Data ini bukan kartu; pemanfaatannya bergantung pada aturan program yang dirujuk.",
  },
  {
    title: "PPG",
    category: "Pendidikan",
    definition:
      "Pendidikan Profesi Guru, yaitu pendidikan profesi untuk calon guru atau guru sesuai jalur yang tersedia. Cek persyaratan dan jadwal dari penyelenggara resmi.",
  },
  {
    title: "SKTM",
    category: "Berkas pendaftaran",
    definition:
      "Surat Keterangan Tidak Mampu yang biasanya diterbitkan oleh pemerintah desa atau kelurahan. Cara mengurus dan kegunaannya dapat berbeda di tiap daerah dan program.",
  },
  {
    title: "Surat Rekomendasi",
    category: "Berkas pendaftaran",
    definition:
      "Surat dukungan dari dosen, pembimbing, atau pihak lain yang mengenal kegiatan akademik dan kontribusimu. Periksa siapa yang boleh memberi rekomendasi dan format yang diminta.",
  },
  {
    title: "Transkrip Nilai",
    category: "Berkas pendaftaran",
    definition:
      "Dokumen resmi yang memuat mata kuliah dan nilai yang telah diperoleh. Beberapa program meminta transkrip terbaru atau salinan yang dilegalisasi.",
  },
  {
    title: "UKT",
    category: "Biaya kuliah",
    definition:
      "Uang Kuliah Tunggal, yaitu biaya pendidikan per semester yang ditetapkan perguruan tinggi. Besaran dan aturan pembayarannya mengikuti kebijakan kampus.",
  },
].sort((a, b) => a.title.localeCompare(b.title, "id"));

export default function GlossaryPage() {
  return (
    <main className="glossary-page">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Ruang Asa, beranda">
          <Image
            className="brand-mark"
            src="/ruang-asa-icon.svg"
            alt=""
            width={40}
            height={40}
          />
          <span>Ruang Asa</span>
        </Link>
        <nav className="top-actions" aria-label="Navigasi akun">
          <Link className="top-link" href="/">
            Beranda
          </Link>
          <Link className="top-link" href="/dasbor">
            Dasbor
          </Link>
          <Link className="top-link" href="/mentor">
            Mentor
          </Link>
          <AccessibilityControls />
          <AccountMenu />
        </nav>
      </header>

      <section className="glossary-hero" aria-labelledby="glossary-title">
        <p className="eyebrow">Panduan istilah pendidikan</p>
        <h1 id="glossary-title">Kamus Beasiswa</h1>
        <p>
          Pahami istilah yang sering muncul saat mencari beasiswa dan
          menyiapkan berkas pendaftaran.
        </p>
      </section>

      <section className="glossary-section" aria-labelledby="terms-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Ringkas dan mudah dipahami</p>
            <h2 id="terms-title">Jelajahi istilah</h2>
          </div>
          <Link className="glossary-home-link" href="/">
            Kembali ke beasiswa
          </Link>
        </div>
        <GlossarySearch terms={terms} />
      </section>

      <footer>
        <p>
          Ketentuan dan istilah dapat berbeda antarpenyelenggara. Pastikan
          informasi terbaru di sumber resmi program beasiswa.
        </p>
      </footer>
    </main>
  );
}

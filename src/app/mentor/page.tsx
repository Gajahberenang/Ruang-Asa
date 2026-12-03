import Image from "next/image";
import Link from "next/link";
import AccountMenu from "@/app/account-menu";
import { MentorBooking } from "./mentor-booking";
import AccessibilityControls from "@/app/accessibility-controls";

export default function MentorPage() {
  return (
    <main className="dashboard-page">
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
          <AccessibilityControls />
          <AccountMenu />
        </nav>
      </header>
      <section className="dashboard-heading">
        <p className="eyebrow">Ruang Asa / Mentor</p>
        <h1>Belajar bareng mentor.</h1>
        <p>
          Booking perlu akun agar mentor tahu siapa yang memesan. Akun tidak
          diperlukan untuk memakai fitur Ruang Asa lainnya.
        </p>
      </section>
      <MentorBooking />
      <footer>
        <p>Jadwal hanya akan ditampilkan setelah mentor mengonfirmasi slotnya.</p>
      </footer>
    </main>
  );
}

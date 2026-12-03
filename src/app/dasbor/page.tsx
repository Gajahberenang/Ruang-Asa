import Image from "next/image";
import Link from "next/link";
import { RoadmapDashboard, RoadmapTasks } from "@/app/roadmap-components";
import { scholarships } from "@/lib/scholarships";
import AccountMenu from "@/app/account-menu";
import { AccountBookings } from "@/app/mentor/mentor-booking";
import AccessibilityControls from "@/app/accessibility-controls";

export default function DashboardPage() {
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
          <Link className="top-link" href="/kamus">
            Kamus
          </Link>
          <Link className="top-link" href="/mentor">
            Mentor
          </Link>
          <AccessibilityControls />
          <AccountMenu />
        </nav>
      </header>
      <section className="dashboard-heading">
        <p className="eyebrow">Ruang Asa / Dasbor</p>
        <h1>Jaga persiapan tetap di jalur.</h1>
        <p>Lihat tugas yang perlu dikerjakan dan pantau kesiapan peta jalanmu.</p>
      </section>
      <RoadmapTasks scholarships={scholarships} />
      <RoadmapDashboard scholarships={scholarships} />
      <AccountBookings />
      <footer>
        <p>
          Tenggat di Ruang Asa adalah perkiraan. Periksa kembali tanggal dan
          persyaratan pada situs resmi penyelenggara.
        </p>
      </footer>
    </main>
  );
}

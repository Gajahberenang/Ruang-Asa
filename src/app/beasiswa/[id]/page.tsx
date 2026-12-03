import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { scholarships } from "@/lib/scholarships";
import { RoadmapPlanner } from "@/app/roadmap-components";
import AccountMenu from "@/app/account-menu";
import AccessibilityControls from "@/app/accessibility-controls";

export const instant = false;

export function generateStaticParams() {
  return scholarships.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/beasiswa/[id]">): Promise<Metadata> {
  const { id } = await params;
  const scholarship = scholarships.find((item) => item.id === id);

  return {
    title: scholarship
      ? `${scholarship.title} — Ruang Asa`
      : "Beasiswa — Ruang Asa",
    description: scholarship?.description,
  };
}

export default async function ScholarshipOverview({
  params,
}: PageProps<"/beasiswa/[id]">) {
  const { id } = await params;
  const scholarship = scholarships.find((item) => item.id === id);

  if (!scholarship) notFound();

  return (
    <main className="scholarship-detail-page">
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
          <Link className="top-link" href="/kamus">
            Kamus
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

      <article className="scholarship-detail">
        <Link className="detail-back" href="/">
          ← Kembali ke daftar beasiswa
        </Link>
        <p className="eyebrow detail-eyebrow">Ringkasan beasiswa</p>
        <div className="card-meta">
          <span className="badge">{scholarship.provider}</span>
          <span className="badge quiet">{scholarship.level}</span>
        </div>
        <h1>{scholarship.title}</h1>
        <p className="detail-description">{scholarship.description}</p>

        <section className="detail-section" aria-labelledby="fields-title">
          <h2 id="fields-title">Bidang studi</h2>
          <div className="card-fields">
            {scholarship.fields.map((field) => (
              <span className="field-tag" key={field}>
                {field}
              </span>
            ))}
          </div>
        </section>

        <section className="detail-section" aria-labelledby="keywords-title">
          <h2 id="keywords-title">Kata kunci</h2>
          <div className="keywords">
            {scholarship.keywords.map((keyword) => (
              <span key={keyword}>{keyword}</span>
            ))}
          </div>
        </section>

        <RoadmapPlanner scholarship={scholarship} />

        <p className="detail-note">
          Ringkasan ini tidak menunjukkan bahwa pendaftaran sedang dibuka.
          Periksa syarat, jadwal, dan cakupan terbaru di situs resmi
          penyelenggara.
        </p>
        <a
          className="official-source-button"
          href={scholarship.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Kunjungi sumber resmi <span aria-hidden="true">↗</span>
        </a>
      </article>

      <footer>
        <p>
          Ruang Asa membantu menemukan sumber informasi. Kami tidak
          memungut biaya pendaftaran dan tidak menjamin penerimaan beasiswa.
        </p>
      </footer>
    </main>
  );
}

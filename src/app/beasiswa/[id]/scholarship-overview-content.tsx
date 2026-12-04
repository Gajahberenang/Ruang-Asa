"use client";

import Link from "next/link";
import FeaturePageLayout from "@/app/feature-page-layout";
import { RoadmapPlanner } from "@/app/roadmap-components";
import { useLanguage } from "@/app/language-provider";
import type { Scholarship } from "@/lib/scholarships";

export default function ScholarshipOverviewContent({
  scholarship,
}: {
  scholarship: Scholarship;
}) {
  const { text } = useLanguage();

  return (
    <FeaturePageLayout
      activePage="road"
      eyebrow="Ruang Asa / Persiapan"
      eyebrowEn="Ruang Asa / Preparation"
      title="Peta Jalan"
      titleEn="Roadmap"
    >
      <article className="scholarship-detail feature-scholarship-detail">
        <Link className="detail-back" href="/">
          {text("← Kembali ke daftar beasiswa", "← Back to scholarships")}
        </Link>
        <p className="eyebrow detail-eyebrow">{text("Ringkasan beasiswa", "Scholarship overview")}</p>
        <div className="card-meta">
          <span className="badge">{scholarship.provider}</span>
          <span className="badge quiet">{scholarship.level}</span>
        </div>
        <h1>{scholarship.title}</h1>
        <p className="detail-description">{scholarship.description}</p>

        <section className="detail-section" aria-labelledby="fields-title">
          <h2 id="fields-title">{text("Bidang studi", "Fields of study")}</h2>
          <div className="card-fields">
            {scholarship.fields.map((field) => (
              <span className="field-tag" key={field}>
                {field}
              </span>
            ))}
          </div>
        </section>

        <section className="detail-section" aria-labelledby="keywords-title">
          <h2 id="keywords-title">{text("Kata kunci", "Keywords")}</h2>
          <div className="keywords">
            {scholarship.keywords.map((keyword) => (
              <span key={keyword}>{keyword}</span>
            ))}
          </div>
        </section>

        <RoadmapPlanner scholarship={scholarship} />

        <p className="detail-note">
          {text(
            "Ringkasan ini tidak menunjukkan bahwa pendaftaran sedang dibuka. Periksa syarat, jadwal, dan cakupan terbaru di situs resmi penyelenggara.",
            "This overview does not indicate that applications are currently open. Check the provider's official site for current requirements, dates, and coverage.",
          )}
        </p>
        <a
          className="official-source-button"
          href={scholarship.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {text("Kunjungi sumber resmi", "Visit official source")} <span aria-hidden="true">↗</span>
        </a>
      </article>
      <footer className="feature-footer">
        <p>
          {text(
            "Ruang Asa membantu menemukan sumber informasi. Kami tidak memungut biaya pendaftaran dan tidak menjamin penerimaan beasiswa.",
            "Ruang Asa helps you find information sources. We do not charge application fees or guarantee scholarship acceptance.",
          )}
        </p>
      </footer>
    </FeaturePageLayout>
  );
}

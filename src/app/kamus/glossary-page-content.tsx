"use client";

import Link from "next/link";
import FeaturePageLayout from "@/app/feature-page-layout";
import { useLanguage } from "@/app/language-provider";
import GlossarySearch from "./glossary-search";

type GlossaryTerm = {
  title: string;
  category: string;
  definition: string;
};

export default function GlossaryPageContent({ terms }: { terms: GlossaryTerm[] }) {
  const { text } = useLanguage();

  return (
    <FeaturePageLayout
      activePage="kamus"
      eyebrow="Ruang Asa / Panduan"
      eyebrowEn="Ruang Asa / Guide"
      title="Kamus Beasiswa"
      titleEn="Scholarship Glossary"
    >
      <section className="feature-hero glass-card" aria-labelledby="glossary-title">
        <p className="eyebrow">{text("Panduan istilah pendidikan", "Education terminology guide")}</p>
        <h1 id="glossary-title">{text("Pahami istilah, mantapkan persiapan.", "Understand the terms. Strengthen your application.")}</h1>
        <p>
          {text(
            "Temukan arti istilah yang sering muncul saat mencari beasiswa dan menyiapkan berkas pendaftaran.",
            "Explore terms commonly used when searching for scholarships and preparing applications.",
          )}
        </p>
      </section>

      <section className="glossary-section" aria-labelledby="terms-title">
        <div className="section-heading feature-section-heading">
          <div>
            <p className="eyebrow">{text("Ringkas dan mudah dipahami", "Clear and concise")}</p>
            <h2 id="terms-title">{text("Jelajahi istilah", "Explore terms")}</h2>
          </div>
          <Link className="glossary-home-link" href="/">
            {text("Kembali ke beasiswa", "Back to scholarships")}
          </Link>
        </div>
        <GlossarySearch terms={terms} />
      </section>

      <footer className="feature-footer">
        <p>
          {text(
            "Ketentuan dan istilah dapat berbeda antarpenyelenggara. Pastikan informasi terbaru di sumber resmi program beasiswa.",
            "Requirements and terminology vary by provider. Check the scholarship's official source for current information.",
          )}
        </p>
      </footer>
    </FeaturePageLayout>
  );
}

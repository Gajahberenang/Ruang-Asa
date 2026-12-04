"use client";

import { useMemo, useState } from "react";
import { useLanguage } from "@/app/language-provider";

type GlossaryTerm = {
  title: string;
  category: string;
  definition: string;
};

const englishTerms: Record<string, GlossaryTerm> = {
  "Beasiswa Afirmasi": {
    title: "Affirmative Scholarship",
    category: "Scholarship programs",
    definition: "Education support for specific groups or regions to broaden access. Eligibility and requirements vary by program.",
  },
  DTKS: {
    title: "DTKS",
    category: "Social assistance",
    definition: "Government social and economic data used as a reference for some assistance programs. Check the latest official rules for how it is used.",
  },
  "Esai Motivasi": {
    title: "Motivation Essay",
    category: "Application documents",
    definition: "An essay explaining your education goals, reasons for choosing a program, relevant experience, and plans for contributing after receiving a scholarship.",
  },
  IPK: {
    title: "GPA",
    category: "Academics",
    definition: "Grade Point Average, a summary of academic results across semesters. Scholarship providers set their own GPA requirements.",
  },
  "KIP Kuliah": {
    title: "KIP Kuliah",
    category: "Education support",
    definition: "A higher-education assistance program for eligible prospective students. Eligibility and application rules follow the latest official guidance.",
  },
  P3KE: {
    title: "P3KE",
    category: "Social assistance",
    definition: "Data used to target efforts to eliminate extreme poverty. It is not a card; its use depends on the rules of the relevant program.",
  },
  PPG: {
    title: "PPG",
    category: "Education",
    definition: "Teacher Professional Education for prospective or current teachers, depending on the available pathway. Check requirements and schedules with the official provider.",
  },
  SKTM: {
    title: "SKTM",
    category: "Application documents",
    definition: "A certificate of financial need usually issued by a village or subdistrict office. Application procedures and accepted uses vary by region and program.",
  },
  "Surat Rekomendasi": {
    title: "Recommendation Letter",
    category: "Application documents",
    definition: "A supporting letter from a lecturer, supervisor, or another person familiar with your academic work and contributions. Check who may recommend you and the required format.",
  },
  "Transkrip Nilai": {
    title: "Academic Transcript",
    category: "Application documents",
    definition: "An official record of completed courses and grades. Some programs require a recent transcript or a certified copy.",
  },
  UKT: {
    title: "UKT",
    category: "Tuition fees",
    definition: "Single Tuition Fee, the education fee set by a university for each semester. Amounts and payment rules depend on university policy.",
  },
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID");
}

export default function GlossarySearch({ terms }: { terms: GlossaryTerm[] }) {
  const { text, language } = useLanguage();
  const [query, setQuery] = useState("");
  const english = language === "en";
  const results = useMemo(() => {
    const normalizedQuery = normalize(query.trim());
    if (!normalizedQuery) return terms;

    return terms.filter((term) => {
      const translated = englishTerms[term.title];
      const searchable = english && translated
        ? `${translated.title} ${translated.category} ${translated.definition}`
        : `${term.title} ${term.category} ${term.definition}`;
      return normalize(searchable).includes(
        normalizedQuery,
      );
    });
  }, [english, query, terms]);

  return (
    <>
      <div className="glossary-search">
        <label htmlFor="glossary-query">{text("Cari istilah", "Search terms")}</label>
        <input
          id="glossary-query"
          type="search"
          value={query}
          maxLength={100}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={text("Contoh: SKTM atau IPK", "For example: SKTM or GPA")}
        />
        <p className="glossary-count" aria-live="polite">
          {english ? `${results.length} terms` : `${results.length} istilah`}
        </p>
      </div>

      {results.length ? (
        <div className="glossary-grid">
          {results.map((term) => (
            <article className="glossary-card" key={term.title}>
              <span className="glossary-category">{englishTerms[term.title] && english ? englishTerms[term.title].category : term.category}</span>
              <h3>{englishTerms[term.title] && english ? englishTerms[term.title].title : term.title}</h3>
              <p>{englishTerms[term.title] && english ? englishTerms[term.title].definition : term.definition}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="glossary-empty">
          <h3>{text("Istilah belum ditemukan", "No terms found")}</h3>
          <p>{text("Coba kata kunci lain atau hapus pencarian.", "Try another keyword or clear your search.")}</p>
          <button type="button" onClick={() => setQuery("")}>
            {text("Hapus pencarian", "Clear search")}
          </button>
        </div>
      )}
    </>
  );
}

"use client";

import { useMemo, useState } from "react";

type GlossaryTerm = {
  title: string;
  category: string;
  definition: string;
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID");
}

export default function GlossarySearch({ terms }: { terms: GlossaryTerm[] }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const normalizedQuery = normalize(query.trim());
    if (!normalizedQuery) return terms;

    return terms.filter((term) =>
      normalize(`${term.title} ${term.category} ${term.definition}`).includes(
        normalizedQuery,
      ),
    );
  }, [query, terms]);

  return (
    <>
      <div className="glossary-search">
        <label htmlFor="glossary-query">Cari istilah</label>
        <input
          id="glossary-query"
          type="search"
          value={query}
          maxLength={100}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Contoh: SKTM atau IPK"
        />
        <p className="glossary-count" aria-live="polite">
          {results.length} istilah
        </p>
      </div>

      {results.length ? (
        <div className="glossary-grid">
          {results.map((term) => (
            <article className="glossary-card" key={term.title}>
              <span className="glossary-category">{term.category}</span>
              <h3>{term.title}</h3>
              <p>{term.definition}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="glossary-empty">
          <h3>Istilah belum ditemukan</h3>
          <p>Coba kata kunci lain atau hapus pencarian.</p>
          <button type="button" onClick={() => setQuery("")}>
            Hapus pencarian
          </button>
        </div>
      )}
    </>
  );
}

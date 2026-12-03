"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { scholarships, type Scholarship } from "@/lib/scholarships";
import ScholarshipChatbot from "@/app/scholarship-chatbot";
import { RoadmapTasks } from "@/app/roadmap-components";
import AccountMenu from "@/app/account-menu";
import AccessibilityControls from "@/app/accessibility-controls";
import {
  PROGRESS_EVENT,
  readProgressState,
  writeProgressState,
} from "@/lib/progress-state";

type SearchResponse = {
  items: Scholarship[];
  total: number;
};

const fields = [
  "Semua bidang",
  "Terbuka untuk semua jurusan",
  "Kesehatan",
  "Pendidikan",
  "Teknik",
  "Sains dan Teknologi",
  "Pertanian dan Lingkungan",
  "Ekonomi dan Bisnis",
  "Sosial dan Hukum",
  "Bahasa dan Seni",
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [field, setField] = useState(fields[0]);
  const [items, setItems] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterReady, setFilterReady] = useState(false);

  useEffect(() => {
    let timer: number | null = null;
    const hydrateFilter = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        try {
          const saved = readProgressState();
          if (typeof saved.kw === "string") setQuery(saved.kw);
          if (
            saved.filter &&
            typeof saved.filter === "object" &&
            "field" in saved.filter &&
            typeof saved.filter.field === "string" &&
            fields.includes(saved.filter.field)
          ) {
            setField(saved.filter.field);
          }
        } catch {
          setError("Data lokal tidak dapat dibaca; pencarian tetap bisa digunakan.");
        } finally {
          setFilterReady(true);
        }
      }, 0);
    };
    hydrateFilter();
    window.addEventListener(PROGRESS_EVENT, hydrateFilter);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, hydrateFilter);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!filterReady) return;
    const timer = window.setTimeout(() => {
      try {
        const saved = readProgressState();
        const filter =
          saved.filter && typeof saved.filter === "object"
            ? saved.filter
            : {};
        writeProgressState({
          ...saved,
          kw: query,
          chips: Array.isArray(saved.chips) ? saved.chips : [],
          filter: { ...filter, field },
        });
      } catch {
        setError("Pencarian belum tersimpan di perangkat ini.");
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [filterReady, query, field]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (field !== fields[0]) params.set("field", field);

        const response = await fetch(`/api/scholarships?${params}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Pencarian beasiswa gagal dimuat.");

        const data = (await response.json()) as SearchResponse;
        setItems(data.items);
      } catch (reason) {
        if (reason instanceof Error && reason.name !== "AbortError") {
          setError(reason.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, field]);

  return (
    <main>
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

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy-block">
          <p className="eyebrow">
            <span className="eyebrow-rule" aria-hidden="true" />
            Ruang Asa / Direktori beasiswa
          </p>
          <h1 id="hero-title">
            Temukan beasiswa
            <span>yang sesuai untukmu.</span>
          </h1>
          <p className="hero-copy">
            Jelajahi peluang pendidikan dari penyelenggara tepercaya, dalam
            satu direktori yang mudah ditelusuri.
          </p>
          <div className="hero-actions">
            <a className="hero-primary" href="#scholarship-query">
              Jelajahi program <span aria-hidden="true">→</span>
            </a>
            <Link className="hero-secondary" href="/kamus">
              Buka kamus
            </Link>
          </div>
          <p className="hero-meta">
            <span className="status-dot" aria-hidden="true" />
            Ringkasan terhubung ke sumber resmi
          </p>
        </div>

        <aside className="hero-showcase" aria-label="Ringkasan katalog">
          <div className="showcase-topline">
            <span>RA / 001</span>
            <span className="showcase-status">
              <span className="status-dot" aria-hidden="true" />
              Katalog aktif
            </span>
          </div>
          <div className="showcase-emblem">
            <Image
              src="/ruang-asa-icon.svg"
              alt=""
              width={76}
              height={76}
              priority
            />
          </div>
          <div className="showcase-stat">
            <span>Program terdaftar</span>
            <strong>{String(scholarships.length).padStart(2, "0")}</strong>
            <span className="showcase-caption">Peluang lokal dan global</span>
          </div>
          <div className="showcase-footer">
            <span>Temukan</span>
            <span>Bandingkan</span>
            <span>Raih asa</span>
          </div>
        </aside>

        <div className="hero-note">
          <span className="hero-note-mark" aria-hidden="true">
            !
          </span>
          <p>
            Informasi di sini gratis. Jangan transfer uang kepada siapa pun
            yang menjanjikan kelulusan. Pastikan jadwal dan syarat terbaru di
            situs resmi penyelenggara.
          </p>
          <span className="hero-note-label">PENGINGAT / 001</span>
        </div>
      </section>

      <RoadmapTasks scholarships={scholarships} />

      <section className="search-section" aria-labelledby="search-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Katalog / 01</p>
            <h2 id="search-title">Cari lintas penyelenggara</h2>
          </div>
          <span className="result-count" aria-live="polite">
            {loading ? "Memuat…" : `${items.length} beasiswa`}
          </span>
        </div>

        <div className="search-panel">
          <label htmlFor="scholarship-query">Nama beasiswa, penyelenggara, atau kata kunci</label>
          <input
            id="scholarship-query"
            type="search"
            value={query}
            maxLength={100}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Contoh: beasiswa kesehatan atau bantuan biaya kuliah"
          />
          <label htmlFor="field-filter">Bidang studi</label>
          <select
            id="field-filter"
            value={field}
            onChange={(event) => setField(event.target.value)}
          >
            {fields.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <p className="source-note">
          Direktori ini menghubungkanmu ke sumber resmi. Periode pendaftaran,
          kuota, dan syarat dapat berubah; keputusan akhir ada pada
          penyelenggara.
        </p>

        {error ? (
          <div className="empty error" role="alert">
            <h3>Pencarian belum berhasil</h3>
            <p>{error} Coba muat ulang halaman.</p>
          </div>
        ) : loading && items.length === 0 ? (
          <div className="empty" role="status">
            Sedang mencari beasiswa…
          </div>
        ) : items.length ? (
          <div className="scholarship-grid">
            {items.map((item) => (
              <article className="scholarship-card" key={item.id}>
                <div className="card-meta">
                  <span className="badge">{item.provider}</span>
                  <span className="badge quiet">{item.level}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="card-fields">
                  {item.fields.map((itemField) => (
                    <span className="field-tag" key={itemField}>
                      {itemField}
                    </span>
                  ))}
                </div>
                <div className="keywords">
                  {item.keywords.slice(0, 4).map((keyword) => (
                    <span key={keyword}>{keyword}</span>
                  ))}
                </div>
                <Link
                  className="overview-link"
                  href={`/beasiswa/${item.id}`}
                >
                  Lihat overview <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty">
            <h3>Belum ada beasiswa yang cocok</h3>
            <p>Coba kata kunci yang lebih umum atau pilih bidang lain.</p>
            <button
              className="clear-button"
              type="button"
              onClick={() => {
                setQuery("");
                setField(fields[0]);
              }}
            >
              Hapus pencarian
            </button>
          </div>
        )}
      </section>

      <footer>
        <p>
          Ruang Asa membantu menemukan sumber informasi. Kami tidak
          memungut biaya pendaftaran dan tidak menjamin penerimaan beasiswa.
        </p>
      </footer>
      <ScholarshipChatbot />
    </main>
  );
}

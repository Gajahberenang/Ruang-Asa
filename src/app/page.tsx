"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { scholarships, type Scholarship } from "@/lib/scholarships";
import ScholarshipChatbot from "@/app/scholarship-chatbot";
import { RoadmapTasks } from "@/app/roadmap-components";
import AccountMenu from "@/app/account-menu";
import ThemeToggle from "@/app/theme-toggle";
import { useAuth } from "@/app/auth-provider";
import { useLanguage } from "@/app/language-provider";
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

type IconName = "home" | "mentor" | "book" | "road" | "grid" | "settings" | "plus" | "search" | "chat" | "arrow" | "bookmark";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    home: <><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></>,
    mentor: <><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-7 8-7s7 2 8 7"/></>,
    book: <><path d="M4 19a3 3 0 0 1 3-3h13V4H7a3 3 0 0 0-3 3z"/><path d="M4 7v12"/></>,
    road: <><path d="M8 3 5 21M16 3l3 18M12 6v3M12 14v4"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 2.4-2.4 1.4-1.2-1.2a8 8 0 0 1-2 .8L15 21h-3l-.3-2.5a8 8 0 0 1-2-.8l-1.9 1.3-2.1-1.5 1-2.2a8 8 0 0 1-.7-2L3.5 13v-2l2.5-.3a8 8 0 0 1 .8-2L5.5 6.8 7 4.7l2.2 1a8 8 0 0 1 2-.7L11.5 2h2l.3 2.5a8 8 0 0 1 2 .8l2.1-1.3 2 1.5-1 2.2a8 8 0 0 1 .7 2l2.5.3v2l-2.5.3a8 8 0 0 1-.8 2Z"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    chat: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/></>,
    arrow: <path d="m9 18 6-6-6-6"/>,
    bookmark: <path d="M6 3h12v18l-6-4-6 4z"/>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function greeting(hour: number, english: boolean) {
  if (hour < 11) return english ? "Good morning" : "Selamat pagi";
  if (hour < 15) return english ? "Good afternoon" : "Selamat siang";
  if (hour < 18) return english ? "Good afternoon" : "Selamat sore";
  return english ? "Good evening" : "Selamat malam";
}

function categoryFor(item: Scholarship, english = false) {
  if (item.fields.some((field) => /Teknik|Sains|Teknologi/i.test(field))) return english ? "Technology" : "Teknologi";
  if (item.fields.some((field) => /Ekonomi|Bisnis/i.test(field))) return english ? "Economics" : "Ekonomi";
  if (item.fields.some((field) => /Pendidikan/i.test(field))) return english ? "Education" : "Pendidikan";
  if (item.fields.some((field) => /Kesehatan/i.test(field))) return english ? "Healthcare" : "Kesehatan";
  return english ? "General" : "Umum";
}

function artworkFor(item: Scholarship) {
  if (item.id === "bank-indonesia") return "finance";
  if (item.id === "sobat-bumi") return "nature";
  if (["chevening", "australia-awards", "fulbright", "erasmus-mundus", "daad", "mext", "lpdp"].includes(item.id)) return "global";
  if (["baznas-cendekia", "djarum-plus", "kse", "teladan", "paragon-scholarship-program"].includes(item.id)) return "community";
  if (item.fields.some((field) => /Teknik|Sains|Teknologi/i.test(field))) return "science";
  return "study";
}

function ScholarshipArtwork({ item }: { item: Scholarship }) {
  const kind = artworkFor(item);
  return (
    <svg
      className={`scholarship-artwork scholarship-artwork--${kind}`}
      viewBox="0 0 240 180"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="120" cy="88" r="67" fill="white" fillOpacity=".08" />
      <circle cx="120" cy="88" r="54" stroke="white" strokeOpacity=".16" />
      {kind === "study" && (
        <g>
          <path d="m75 73 45-22 45 22-45 21-45-21Z" fill="#FFE0A8" />
          <path d="M92 82v20c16 10 40 10 56 0V82l-28 13-28-13Z" fill="#FFF8EC" />
          <path d="m164 74 9 4v25" stroke="#FFE0A8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="173" cy="107" r="5" fill="#E5384A" />
          <path d="M74 120c17-8 32-6 46 3v23c-15-9-30-10-46-3v-23Zm92 0c-17-8-32-6-46 3v23c15-9 30-10 46-3v-23Z" fill="#FFF8EC" />
          <path d="M83 127c10-4 19-4 28 1m46-1c-10-4-19-4-28 1" stroke="#D8AEB2" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {kind === "finance" && (
        <g>
          <path d="M71 133h98" stroke="white" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" />
          <rect x="82" y="106" width="18" height="27" rx="4" fill="#FFD49A" />
          <rect x="111" y="88" width="18" height="45" rx="4" fill="#FFF1DA" />
          <rect x="140" y="69" width="18" height="64" rx="4" fill="#E5384A" />
          <path d="m80 94 32-20 23 9 31-31" stroke="#FFE0A8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m154 52 12-1-2 12" stroke="#FFE0A8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === "nature" && (
        <g>
          <path d="M120 139V75m0 36c-3-22-21-35-43-34 2 22 17 35 43 34Zm0-17c4-23 23-37 46-35-3 23-19 37-46 35Z" fill="#E8FFD6" fillOpacity=".92" />
          <path d="M120 111c-4-20-18-29-33-29m33 9c4-19 18-29 34-29" stroke="#7EBB83" strokeWidth="4" strokeLinecap="round" />
          <path d="M84 142h72" stroke="#FFE0A8" strokeWidth="5" strokeLinecap="round" />
          <circle cx="77" cy="65" r="5" fill="#FFE0A8" />
          <circle cx="166" cy="55" r="4" fill="white" />
        </g>
      )}
      {kind === "global" && (
        <g>
          <circle cx="120" cy="88" r="40" fill="#D9F0FF" fillOpacity=".16" stroke="#F4F7FF" strokeWidth="4" />
          <path d="M80 88h80M120 48c-14 12-20 25-20 40s6 28 20 40m0-80c14 12 20 25 20 40s-6 28-20 40M88 66c19 10 45 10 64 0m-64 44c19-10 45-10 64 0" stroke="#F4F7FF" strokeOpacity=".82" strokeWidth="3" />
          <path d="M54 111c13 28 40 45 69 45 26 0 47-11 63-31" stroke="#FFE0A8" strokeWidth="4" strokeLinecap="round" strokeDasharray="5 8" />
          <path d="m179 126 8 9 12-1" stroke="#FFE0A8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === "community" && (
        <g>
          <circle cx="92" cy="78" r="14" fill="#FFD5B5" />
          <circle cx="148" cy="78" r="14" fill="#FFE8C9" />
          <circle cx="120" cy="65" r="16" fill="#FFF8EC" />
          <path d="M62 132c2-20 13-31 30-31s28 11 30 31v9H62v-9Zm56-13c4-17 14-26 30-26s26 11 30 31v17h-60v-22Z" fill="#FFF8EC" />
          <path d="M120 107c-8-8-20 4-11 13l11 11 11-11c9-9-3-21-11-13Z" fill="#E5384A" />
        </g>
      )}
      {kind === "science" && (
        <g>
          <ellipse cx="120" cy="88" rx="48" ry="19" stroke="#FFF8EC" strokeWidth="4" />
          <ellipse cx="120" cy="88" rx="48" ry="19" stroke="#FFD49A" strokeWidth="4" transform="rotate(60 120 88)" />
          <ellipse cx="120" cy="88" rx="48" ry="19" stroke="#F6A2AD" strokeWidth="4" transform="rotate(120 120 88)" />
          <circle cx="120" cy="88" r="9" fill="#FFE0A8" />
          <circle cx="160" cy="65" r="6" fill="#E5384A" />
        </g>
      )}
    </svg>
  );
}

export default function Home() {
  const { language, text } = useLanguage();
  const english = language === "en";
  const { profile } = useAuth();
  const [query, setQuery] = useState("");
  const [field, setField] = useState(fields[0]);
  const [items, setItems] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterReady, setFilterReady] = useState(false);
  const [hour, setHour] = useState(20);

  useEffect(() => {
    const timer = window.setTimeout(() => setHour(new Date().getHours()), 0);
    return () => window.clearTimeout(timer);
  }, []);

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

  const featured = items[0];
  const recommendations = items.slice(1, 4);

  return (
    <main className="dashboard-shell home-shell">
      <aside className="rail" aria-label="Navigasi utama">
        <Link className="rail-logo" href="/" aria-label="Ruang Asa, beranda">{"//"}</Link>
        <nav className="rail-nav">
          <Link className="rail-button active" href="/" aria-label={text("Beranda", "Home")} aria-current="page" title={text("Beranda", "Home")}><Icon name="home" /></Link>
          <Link className="rail-button" href="/mentor" aria-label={text("Mentor", "Mentor")} title={text("Mentor", "Mentor")}><Icon name="mentor" /></Link>
          <Link className="rail-button" href="/kamus" aria-label={text("Kamus", "Glossary")} title={text("Kamus", "Glossary")}><Icon name="book" /></Link>
          <Link className="rail-button" href="/beasiswa/kip-kuliah#peta-kip-kuliah" aria-label={text("Peta Jalan", "Roadmap")} title={text("Peta Jalan", "Roadmap")}><Icon name="road" /></Link>
          <Link className="rail-button" href="/dasbor" aria-label={text("Dasbor", "Dashboard")} title={text("Dasbor", "Dashboard")}><Icon name="grid" /></Link>
          <Link className="rail-button" href="/pengaturan" aria-label={text("Pengaturan", "Settings")} title={text("Pengaturan", "Settings")}><Icon name="settings" /></Link>
        </nav>
        <a className="rail-add" href="#scholarship-query" aria-label={text("Cari peluang", "Find scholarships")} title={text("Cari peluang", "Find scholarships")}><Icon name="plus" /></a>
      </aside>

      <section className="dashboard-content">
        <header className="dashboard-topline home-topline">
          <div className="greeting">
            <strong>{greeting(hour, english)}, <b>{profile?.nama?.trim() || text("teman", "friend")}</b></strong>
            <span>{text("Temukan peluang pendidikanmu", "Find your education opportunities")}</span>
          </div>
          <label className="dashboard-search">
            <Icon name="search" size={18} />
            <span className="sr-only">{text("Cari nama beasiswa, penyelenggara, atau kata kunci", "Search scholarships, providers, or keywords")}</span>
            <input
              id="scholarship-query"
              type="search"
              value={query}
              maxLength={100}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={text("Cari peluang beasiswa...", "Search scholarships...")}
            />
          </label>
          <label className="home-field-filter">
            <span className="sr-only">{text("Filter bidang studi", "Filter by field of study")}</span>
            <select id="field-filter" value={field} onChange={(event) => setField(event.target.value)}>
              {fields.map((option, index) => {
                const englishFields = ["All fields", "Open to all majors", "Healthcare", "Education", "Engineering", "Science and Technology", "Agriculture and Environment", "Economics and Business", "Social Sciences and Law", "Languages and Arts"];
                return <option key={option} value={option}>{english ? englishFields[index] : option}</option>;
              })}
            </select>
          </label>
          <div className="dashboard-tools"><ThemeToggle /><AccountMenu /></div>
        </header>

        <div className="dashboard-grid home-grid">
          <div className="dashboard-main">
            <article className="glass-card featured-card home-featured" aria-labelledby="hero-title">
              {featured ? (
                <>
                  <div className="featured-copy">
                    <div className="featured-badges">
                      <span className="popular-badge">{text("Pilihan", "Featured")}</span>
                      <span>{categoryFor(featured, english)}</span>
                    </div>
                    <h1 id="hero-title">{featured.title}</h1>
                    <p>{featured.description}</p>
                    <div className="featured-registration">
                      <span className="featured-provider">{featured.provider}</span>
                    </div>
                    <Link className="featured-detail" href={`/beasiswa/${featured.id}`}>{text("Lihat detail", "View details")}</Link>
                  </div>
                  <div className="featured-art"><ScholarshipArtwork item={featured} /></div>
                  <div className="carousel-dots" aria-hidden="true"><i /><i className="active" /><i /></div>
                </>
              ) : (
                <div className="home-featured-empty">
                  <span className="eyebrow">{text("Ruang Asa / Direktori beasiswa", "Ruang Asa / Scholarship directory")}</span>
                  <h1 id="hero-title">{loading ? text("Memuat peluang beasiswa...", "Loading scholarships...") : text("Temukan peluang untukmu.", "Find opportunities for you.")}</h1>
                  <p>{loading ? text("Sedang menyiapkan direktori.", "Preparing the directory.") : text("Coba ubah kata kunci atau bidang studi untuk menemukan peluang.", "Try changing your keyword or field of study.")}</p>
                  {!loading && <button className="featured-detail" type="button" onClick={() => { setQuery(""); setField(fields[0]); }}>{text("Hapus filter", "Clear filters")}</button>}
                </div>
              )}
            </article>

            <RoadmapTasks scholarships={scholarships} />

            <section className="opportunity-section" aria-labelledby="new-opportunities-title">
              <div className="section-heading">
                <h2 id="new-opportunities-title">{text("Peluang Pilihan", "Featured opportunities")}</h2>
                <a href="#all-opportunities">{text("Lihat Semua", "View all")}</a>
              </div>
              {loading && !items.length ? (
                <div className="glass-card home-loading" role="status">{text("Sedang mencari beasiswa…", "Searching scholarships…")}</div>
              ) : items.length ? (
                <div className="opportunity-carousel home-carousel" aria-label={text("Peluang beasiswa pilihan", "Featured scholarships")} tabIndex={0}>
                  {items.slice(0, 8).map((item, index) => (
                    <Link className="opportunity-card" href={`/beasiswa/${item.id}`} key={item.id}>
                      <div className={`opportunity-art art-${index % 4}`}><ScholarshipArtwork item={item} /></div>
                      {index === 0 && <span className="card-bookmark" aria-label={text("Peluang pilihan", "Featured opportunity")}><Icon name="bookmark" size={16} /></span>}
                      <div className="opportunity-copy"><span>{categoryFor(item, english)}</span><h3>{item.title}</h3></div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="glass-card home-loading">{text("Belum ada peluang yang cocok dengan filter ini.", "No opportunities match these filters.")}</div>
              )}
            </section>

            <div className="glass-card home-warning">
              <span aria-hidden="true">!</span>
              <p>{text("Informasi di sini gratis. Jangan transfer uang kepada siapa pun yang menjanjikan kelulusan. Pastikan jadwal dan syarat terbaru di situs resmi penyelenggara.", "Information here is free. Never pay anyone who promises acceptance. Check the provider's official site for current dates and requirements.")}</p>
            </div>
          </div>

          <aside className="dashboard-side home-side">
            <section className="recommendations" aria-labelledby="recommendation-title">
              <h2 className="sr-only" id="recommendation-title">{text("Peluang lainnya", "More opportunities")}</h2>
              {recommendations.map((item) => (
                <Link className="glass-card recommendation-card" href={`/beasiswa/${item.id}`} key={item.id}>
                  <div className="recommendation-icon"><Icon name="bookmark" /></div>
                  <div><strong>{item.title}</strong><span>{item.provider}</span></div>
                  <Icon name="arrow" size={18} />
                </Link>
              ))}
            </section>
            <section className="glass-card home-catalog-stats" aria-live="polite">
              <h2>{loading ? text("Memuat direktori", "Loading directory") : english ? `${items.length} opportunities found` : `${items.length} peluang ditemukan`}</h2>
              <p>{field === fields[0] ? text("Dari berbagai bidang dan penyelenggara", "Across many fields and providers") : `${text("Bidang", "Field")}: ${field}`}</p>
              <div className="home-stat-icon"><Icon name="book" size={26} /></div>
              <Link href="#all-opportunities">{text("Jelajahi direktori", "Explore directory")} <Icon name="arrow" size={16} /></Link>
            </section>
          </aside>
        </div>

        <section className="home-directory" id="all-opportunities" aria-labelledby="search-title">
          <div className="section-heading home-directory-heading">
            <div><span className="home-kicker">{text("Katalog / Direktori", "Catalog / Directory")}</span><h2 id="search-title">{text("Semua Peluang", "All opportunities")}</h2></div>
            <span className="result-count" aria-live="polite">{loading ? text("Memuat…", "Loading…") : english ? `${items.length} scholarships` : `${items.length} beasiswa`}</span>
          </div>
          <p className="source-note">{text("Direktori ini menghubungkanmu ke sumber resmi. Periode pendaftaran, kuota, dan syarat dapat berubah; keputusan akhir ada pada penyelenggara.", "This directory links to official sources. Application periods, quotas, and requirements may change; providers make all final decisions.")}</p>
          {error ? (
            <div className="glass-card home-empty" role="alert"><h3>{text("Pencarian belum berhasil", "Search failed")}</h3><p>{error} {text("Coba muat ulang halaman.", "Try refreshing the page.")}</p></div>
          ) : loading && !items.length ? (
            <div className="glass-card home-empty" role="status">{text("Sedang mencari beasiswa…", "Searching scholarships…")}</div>
          ) : items.length ? (
            <div className="scholarship-grid home-scholarship-grid">
              {items.map((item, index) => (
                <article className="scholarship-card home-scholarship-card" key={item.id}>
                  <div className={`home-card-art art-${index % 4}`}><ScholarshipArtwork item={item} /></div>
                  <div className="card-meta"><span className="badge">{item.provider}</span><span className="badge quiet">{item.level}</span></div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div className="card-fields">{item.fields.map((itemField) => <span className="field-tag" key={itemField}>{itemField}</span>)}</div>
                  <div className="keywords">{item.keywords.slice(0, 4).map((keyword) => <span key={keyword}>{keyword}</span>)}</div>
                  <Link className="overview-link" href={`/beasiswa/${item.id}`}>{text("Lihat overview", "View overview")} <span aria-hidden="true">→</span></Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="glass-card home-empty">
              <h3>{text("Belum ada beasiswa yang cocok", "No matching scholarships")}</h3>
              <p>{text("Coba kata kunci yang lebih umum atau pilih bidang lain.", "Try a broader keyword or choose another field.")}</p>
              <button className="clear-button" type="button" onClick={() => { setQuery(""); setField(fields[0]); }}>{text("Hapus pencarian", "Clear search")}</button>
            </div>
          )}
        </section>

        <footer className="home-footer">
          <p>{text("Ruang Asa membantu menemukan sumber informasi. Kami tidak memungut biaya pendaftaran dan tidak menjamin penerimaan beasiswa.", "Ruang Asa helps you find information sources. We do not charge application fees or guarantee scholarship acceptance.")}</p>
        </footer>
      </section>

      <aside className="mentor-rail" aria-label={text("Informasi mentor", "Mentor information")}>
        <Link className="mentor-empty" href="/mentor" aria-label={text("Buka halaman Mentor", "Open mentor page")}><Icon name="chat" /><span>{text("Belum ada", "None available")}</span></Link>
        <Link className="mentor-chat" href="/mentor" aria-label={text("Lihat mentor", "View mentors")}><Icon name="mentor" /></Link>
        <Link className="mentor-add" href="/mentor" aria-label={text("Buka halaman Mentor", "Open mentor page")}><Icon name="plus" /></Link>
      </aside>

      <nav className="bottom-nav" aria-label={text("Navigasi utama ponsel", "Mobile navigation")}>
        <Link className="active" href="/" aria-label={text("Beranda", "Home")} aria-current="page"><Icon name="home" /><span>{text("Beranda", "Home")}</span></Link>
        <Link href="/mentor" aria-label={text("Mentor", "Mentor")}><Icon name="mentor" /><span>{text("Mentor", "Mentor")}</span></Link>
        <Link href="/kamus" aria-label={text("Kamus", "Glossary")}><Icon name="book" /><span>{text("Kamus", "Glossary")}</span></Link>
        <Link href="/dasbor" aria-label={text("Dasbor", "Dashboard")}><Icon name="grid" /><span>{text("Dasbor", "Dashboard")}</span></Link>
        <Link href="/pengaturan" aria-label={text("Pengaturan", "Settings")}><Icon name="settings" /><span>{text("Pengaturan", "Settings")}</span></Link>
      </nav>
      <ScholarshipChatbot />
    </main>
  );
}

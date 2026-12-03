"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import AccessibilityControls from "@/app/accessibility-controls";
import AccountMenu from "@/app/account-menu";
import ThemeToggle from "@/app/theme-toggle";
import { useAuth } from "@/app/auth-provider";
import { PROGRESS_EVENT, readProgressState, writeProgressState, type ProgressState } from "@/lib/progress-state";
import { scholarships, type Scholarship } from "@/lib/scholarships";
import { mentorSlots } from "@/lib/mentor-slots";

type IconName = "home" | "mentor" | "book" | "road" | "grid" | "plus" | "search" | "chat" | "arrow" | "file" | "clock" | "calendar" | "bookmark";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    home: <><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></>,
    mentor: <><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-7 8-7s7 2 8 7"/></>,
    book: <><path d="M4 19a3 3 0 0 1 3-3h13V4H7a3 3 0 0 0-3 3z"/><path d="M4 7v12"/></>,
    road: <><path d="M8 3 5 21M16 3l3 18M12 6v3M12 14v4"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    chat: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/></>,
    arrow: <path d="m9 18 6-6-6-6"/>,
    file: <><path d="M6 2h8l4 4v16H6z"/><path d="M14 2v5h5M9 12h6M9 16h6"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    bookmark: <path d="M6 3h12v18l-6-4-6 4z"/>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function greeting(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

function progressFor(item: Scholarship, state: ProgressState) {
  const checks = state.checks[item.id] ?? {};
  const done = item.docs.filter((doc) => checks[doc.n]).length;
  return item.docs.length ? Math.round((done / item.docs.length) * 100) : 0;
}

function matchScore(item: Scholarship, state: ProgressState, jurusan: string) {
  const progress = progressFor(item, state);
  const haystack = `${item.title} ${item.fields.join(" ")} ${item.keywords.join(" ")}`.toLowerCase();
  const profileHit = jurusan.trim() && haystack.includes(jurusan.toLowerCase().split(" ")[0]) ? 18 : 0;
  return Math.min(99, 64 + profileHit + Math.round(progress / 5));
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export default function DashboardShell() {
  const { profile, toast: authToast } = useAuth();
  const [state, setState] = useState<ProgressState>({
    kw: "", chips: [], checks: {}, plans: {}, filter: {},
  });
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [hidden, setHidden] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [hour, setHour] = useState(20);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHour(new Date().getHours());
    const refresh = () => {
      try {
        const saved = readProgressState();
        setState(saved);
        setQuery(typeof saved.kw === "string" ? saved.kw : "");
        const rawHidden = window.localStorage.getItem("ruang-asa-hidden-deadlines");
        setHidden(rawHidden ? JSON.parse(rawHidden) as string[] : []);
      } catch {
        setNotice("Data tersimpan tidak dapat dibaca.");
      } finally {
        setReady(true);
      }
    };
    refresh();
    window.addEventListener(PROGRESS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const ranked = useMemo(
    () => [...scholarships].sort((a, b) =>
      matchScore(b, state, profile?.jurusan || "") - matchScore(a, state, profile?.jurusan || "")
    ),
    [state, profile?.jurusan],
  );

  const visible = useMemo(() => {
    const searched = ranked.filter((item) => {
      const text = `${item.title} ${item.provider} ${item.fields.join(" ")}`.toLowerCase();
      return text.includes(query.toLowerCase().trim());
    });
    return tab === "mine"
      ? searched.filter((item) => state.plans[item.id] || Object.values(state.checks[item.id] ?? {}).some(Boolean))
      : searched;
  }, [ranked, query, tab, state]);

  const banner = visible[0] || ranked[0];
  const bannerScore = matchScore(banner, state, profile?.jurusan || "");
  const recommendations = ranked.filter((item) => item.id !== banner.id).slice(0, 3);
  const deadlineItems = ranked.filter((item) => state.plans[item.id] && !hidden.includes(item.id));

  const planned = ranked.filter((item) => state.plans[item.id]);
  const readiness = planned.length
    ? Math.round(planned.reduce((sum, item) => sum + progressFor(item, state), 0) / planned.length)
    : 0;
  const activeBookings = Array.isArray(state.bookings) ? state.bookings.length : 0;
  const readyDocuments = ranked.reduce((sum, item) =>
    sum + Object.values(state.checks[item.id] ?? {}).filter(Boolean).length, 0);
  const name = profile?.nama?.trim();

  function updateSearch(value: string) {
    setQuery(value);
    try {
      writeProgressState({ ...state, kw: value });
    } catch {
      setNotice("Pencarian belum tersimpan.");
    }
  }

  function hideDeadline(id: string) {
    const next = [...hidden, id];
    setHidden(next);
    window.localStorage.setItem("ruang-asa-hidden-deadlines", JSON.stringify(next));
  }

  function scrollCarousel(direction: number) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    carouselRef.current?.scrollBy({ left: direction * 220, behavior: reduced ? "auto" : "smooth" });
  }

  function categoryFor(item: Scholarship) {
    if (item.fields.some((field) => /Teknik|Sains|Teknologi/i.test(field))) return "Teknologi";
    if (item.fields.some((field) => /Ekonomi|Bisnis/i.test(field))) return "Ekonomi";
    if (item.fields.some((field) => /Pendidikan/i.test(field))) return "Pendidikan";
    return "Umum";
  }

  return (
    <main className="dashboard-shell">
      <aside className="rail" aria-label="Navigasi utama">
        <Link className="rail-logo" href="/" aria-label="Ruang Asa, beranda">{"//"}</Link>
        <nav className="rail-nav">
          <Link className="rail-button" href="/" aria-label="Beranda" title="Beranda"><Icon name="home" /></Link>
          <Link className="rail-button" href="/mentor" aria-label="Mentor" title="Mentor"><Icon name="mentor" /></Link>
          <Link className="rail-button" href="/kamus" aria-label="Kamus" title="Kamus"><Icon name="book" /></Link>
          <Link className="rail-button" href="/beasiswa/kip-kuliah#peta-kip-kuliah" aria-label="Peta Jalan" title="Peta Jalan"><Icon name="road" /></Link>
          <Link className="rail-button active" href="/dasbor" aria-label="Dasbor" aria-current="page" title="Dasbor"><Icon name="grid" /></Link>
        </nav>
        <Link className="rail-add" href="/" aria-label="Tambah peluang" title="Tambah peluang"><Icon name="plus" /></Link>
      </aside>

      <section className="dashboard-content">
        <header className="dashboard-topline">
          <div className="greeting">
            <strong>{greeting(hour)}, <b>{name || "teman"}</b></strong>
            <span>Siapkan langkah terdekatmu</span>
          </div>
          <label className="dashboard-search">
            <Icon name="search" size={18} />
            <span className="sr-only">Cari peluang</span>
            <input value={query} onChange={(event) => updateSearch(event.target.value)} placeholder="Cari peluang beasiswa..." />
          </label>
          <div className="dashboard-tabs" aria-label="Filter peluang">
            <button type="button" className={tab === "all" ? "active" : ""} aria-pressed={tab === "all"} onClick={() => setTab("all")}>Semua Peluang</button>
            <button type="button" className={tab === "mine" ? "active" : ""} aria-pressed={tab === "mine"} onClick={() => setTab("mine")}>Punyaku</button>
          </div>
          <div className="dashboard-tools"><ThemeToggle /><AccessibilityControls /><AccountMenu /></div>
        </header>

        <div className="dashboard-grid">
          <div className="dashboard-main">
            <article className="glass-card featured-card">
              <div className="featured-copy">
                <div className="featured-badges">
                  <span className="popular-badge">Populer</span>
                  <span>{categoryFor(banner)}</span>
                  <span className="match-badge">Cocok {bannerScore}%</span>
                </div>
                <h1>{banner.title}</h1>
                <p>{banner.description}</p>
                <div className="featured-registration">
                  <div className="avatar-stack" aria-hidden="true"><span>AS</span><span>RZ</span><span>DN</span></div>
                  <span>+53 mahasiswa mendaftar</span>
                </div>
                <Link className="featured-detail" href={`/beasiswa/${banner.id}`}>Lihat detail</Link>
              </div>
              <div className="featured-art" aria-hidden="true"><span>{banner.title.slice(0, 1)}</span></div>
              <div className="carousel-dots" aria-label="Peluang unggulan"><i /><i className="active" /><i /></div>
            </article>

            <section className="opportunity-section" aria-labelledby="new-opportunities-title">
              <div className="section-heading">
                <h2 id="new-opportunities-title">Peluang Baru</h2>
                <Link href="/">Lihat Semua</Link>
              </div>
              <div className="carousel-controls">
                <button type="button" onClick={() => scrollCarousel(-1)} aria-label="Peluang sebelumnya"><Icon name="arrow" /></button>
                <button type="button" onClick={() => scrollCarousel(1)} aria-label="Peluang berikutnya"><Icon name="arrow" /></button>
              </div>
              <div className="opportunity-carousel" ref={carouselRef} tabIndex={0} aria-label="Daftar peluang baru">
                {(visible.length ? visible : ranked).slice(0, 8).map((item, index) => (
                  <Link className="opportunity-card" href={`/beasiswa/${item.id}`} key={item.id}>
                    <div className={`opportunity-art art-${index % 4}`} aria-hidden="true"><span>{item.title.slice(0, 1)}</span></div>
                    {index === 0 && <span className="card-bookmark" aria-label="Simpan peluang"><Icon name="bookmark" size={16} /></span>}
                    <div className="opportunity-copy">
                      <span>{categoryFor(item)}</span>
                      <h3>{item.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="deadlines-section" aria-labelledby="deadlines-title">
              <div className="section-heading"><h2 id="deadlines-title">Tenggat Terakhir</h2></div>
              {!ready ? <div className="glass-card empty-card" role="status">Memuat tenggat…</div> :
                deadlineItems.length ? deadlineItems.slice(0, 4).map((item) => {
                  const plan = state.plans[item.id];
                  const dl = plan?.dl || item.dl;
                  const days = Math.max(0, Math.ceil((new Date(`${dl}T00:00:00`).getTime() - Date.now()) / 86400000));
                  const progress = progressFor(item, state);
                  const done = item.docs.filter((doc) => state.checks[item.id]?.[doc.n]).length;
                  return (
                    <article className="glass-card deadline-card" key={item.id}>
                      <div className="deadline-icon"><Icon name="calendar" /></div>
                      <div className="deadline-info">
                        <strong>{item.title}</strong>
                        <span>{categoryFor(item)} · {days} hari lagi</span>
                      </div>
                      <div className="deadline-progress">
                        <span>{done}/{item.docs.length} berkas</span>
                        <div><i style={{ width: `${progress}%` }} /></div>
                      </div>
                      <Link className="deadline-action" href={`/beasiswa/${item.id}#peta-${item.id}`}>Lanjutkan</Link>
                      <button className="deadline-hide" type="button" aria-label={`Sembunyikan ${item.title}`} onClick={() => hideDeadline(item.id)}>×</button>
                    </article>
                  );
                }) : (
                  <div className="glass-card empty-card">
                    <div className="empty-icon"><Icon name="road" size={24} /></div>
                    <div><strong>Belum ada tenggat aktif</strong><p>Mulai dari satu peluang dan buat peta jalanmu.</p></div>
                    <Link className="deadline-action" href="/">Ke Beranda</Link>
                  </div>
                )}
            </section>
          </div>

          <aside className="dashboard-side">
            <section className="recommendations" aria-labelledby="recommendation-title">
              <h2 className="sr-only" id="recommendation-title">Rekomendasi peluang</h2>
              {recommendations.map((item) => (
                <Link className="glass-card recommendation-card" href={`/beasiswa/${item.id}`} key={item.id}>
                  <div className="recommendation-icon"><Icon name={categoryFor(item) === "Pendidikan" ? "book" : "bookmark"} /></div>
                  <div><strong>{item.title}</strong><span>{item.provider}</span></div>
                  <Icon name="arrow" size={18} />
                </Link>
              ))}
            </section>

            <section className="glass-card stats-card" aria-labelledby="stats-title">
              <h2 id="stats-title">Statistikmu</h2>
              {!planned.length && <p className="stats-empty">Mulai dari satu peluang</p>}
              <div className="stats-ring">
                <svg viewBox="0 0 120 120" role="img" aria-label={`Kesiapan berkas ${readiness} persen`}>
                  <defs><linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ff6a45"/><stop offset=".7" stopColor="#e5384a"/><stop offset="1" stopColor="#7d32aa"/></linearGradient></defs>
                  <circle className="ring-track" cx="60" cy="60" r="48"/>
                  <circle className="ring-value" cx="60" cy="60" r="48" pathLength="100" style={{ "--ring-progress": `${readiness}` } as CSSProperties}/>
                </svg>
                <strong>{readiness}%</strong>
              </div>
              <div className="stats-mini">
                <div><span className="mini-icon red"><Icon name="file" size={16}/></span><strong>{readyDocuments}</strong><small>Berkas siap</small></div>
                <div><span className="mini-icon white"><Icon name="clock" size={16}/></span><strong>{planned.length}</strong><small>Tenggat aktif</small></div>
                <div><span className="mini-icon blue"><Icon name="mentor" size={16}/></span><strong>{activeBookings}</strong><small>Sesi mentor</small></div>
              </div>
            </section>
          </aside>
        </div>
      </section>

      <aside className="mentor-rail" aria-label="Mentor tersedia">
        {mentorSlots.length ? mentorSlots.map((mentor) => (
          <Link className="mentor-avatar" href={`/mentor?mentor=${encodeURIComponent(mentor.mentorId)}&slot=${encodeURIComponent(mentor.slot)}`} key={mentor.mentorId} aria-label={`${mentor.mentorName}, tersedia`}>
            <span>{initials(mentor.mentorName)}<i /></span>
            <small>Tersedia</small>
          </Link>
        )) : <Link className="mentor-empty" href="/mentor" aria-label="Buka halaman Mentor"><Icon name="chat" /><span>Belum ada</span></Link>}
        <Link className="mentor-chat" href="/mentor" aria-label="Buka chat mentor"><Icon name="chat" /></Link>
        <Link className="mentor-add" href="/mentor" aria-label="Tambahkan sesi mentor"><Icon name="plus" /></Link>
      </aside>

      <nav className="bottom-nav" aria-label="Navigasi utama ponsel">
        <Link href="/" aria-label="Beranda"><Icon name="home" /><span>Beranda</span></Link>
        <Link href="/mentor" aria-label="Mentor"><Icon name="mentor" /><span>Mentor</span></Link>
        <Link href="/kamus" aria-label="Kamus"><Icon name="book" /><span>Kamus</span></Link>
        <Link className="active" href="/dasbor" aria-label="Dasbor" aria-current="page"><Icon name="grid" /><span>Dasbor</span></Link>
      </nav>

      {(notice || authToast) && <div className="dashboard-toast" role="status" aria-live="polite">{notice || authToast}</div>}
    </main>
  );
}
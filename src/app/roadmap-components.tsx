"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildPlan,
  daysUntil,
  isValidISODate,
  type RoadmapChecks,
  type RoadmapStep,
} from "@/lib/roadmap";
import {
  EMPTY_PROGRESS,
  PROGRESS_EVENT,
  readProgressState,
  writeProgressState,
  type ProgressState,
} from "@/lib/progress-state";
import type { Scholarship } from "@/lib/scholarships";
import { useLanguage } from "@/app/language-provider";

function todayISO(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function statusLabel(status: RoadmapStep["status"], english: boolean): string {
  if (!english) return status;
  return {
    selesai: "completed",
    "hari ini": "today",
    terlambat: "overdue",
    terjadwal: "scheduled",
  }[status];
}

function stepLabel(name: string, english: boolean): string {
  if (!english) return name;
  const translations: Record<string, string> = {
    "Cek ulang dan kirim pendaftaran": "Review and submit application",
    "Cek ulang semua berkas dan kirim pendaftaran": "Review all documents and submit application",
    "Minta masukan mentor untuk esai": "Ask a mentor to review your essay",
    "Minta surat rekomendasi": "Request a recommendation letter",
  };
  return translations[name] ?? name;
}

function stepTip(tip: string, english: boolean): string {
  if (!english) return tip;
  const translations: Record<string, string> = {
    "Cocokkan semua berkas dengan panduan resmi, lalu simpan bukti pengiriman.": "Check every document against the official guide, then save proof of submission.",
    "Kirim draf dan pertanyaan spesifik agar masukan mentor lebih mudah ditindaklanjuti.": "Share a draft and specific questions so you can act on your mentor's feedback.",
    "Sertakan panduan beasiswa, tenggat, dan ringkasan tujuan kepada pemberi rekomendasi.": "Share the scholarship guide, deadline, and a summary of your goals with your recommender.",
  };
  return translations[tip] ?? tip;
}

function useToday(): string {
  const [today, setToday] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setToday(todayISO()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return today;
}

function useRoadmapState() {
  const { text } = useLanguage();
  const [state, setState] = useState<ProgressState>(EMPTY_PROGRESS);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const refresh = () => {
      try {
        setState(readProgressState());
      } catch {
        setToast(text("Data tersimpan tidak dapat dibaca. Data tidak diubah.", "Saved data could not be read and was not changed."));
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
  }, [text]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const save = useCallback((next: ProgressState) => {
    try {
      setState(writeProgressState(next));
      setToast(text("Perubahan tersimpan.", "Changes saved."));
    } catch {
      setState(next);
      setToast(text("Perubahan belum tersimpan. Periksa ruang penyimpanan browser.", "Changes were not saved. Check your browser storage."));
    }
  }, [text]);

  return { state, ready, toast, save };
}

function formatDate(iso: string, language: "id" | "en"): string {
  if (!isValidISODate(iso)) return "Tanggal belum diatur";
  return new Intl.DateTimeFormat(language === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00.000Z`));
}

function calendarUrl(step: RoadmapStep): string {
  const start = step.startISO.replaceAll("-", "");
  const endDate = new Date(`${step.targetISO}T00:00:00.000Z`);
  endDate.setUTCDate(endDate.getUTCDate() + 1);
  const end = endDate.toISOString().slice(0, 10).replaceAll("-", "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: step.name,
    dates: `${start}/${end}`,
    details: step.tip,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function progressFor(scholarship: Scholarship, checks: RoadmapChecks): number {
  if (scholarship.docs.length === 0) return 0;
  const complete = scholarship.docs.filter((doc) => checks[doc.n]).length;
  return Math.round((complete / scholarship.docs.length) * 100);
}

function Toast({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="roadmap-toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}

export function RoadmapPlanner({ scholarship }: { scholarship: Scholarship }) {
  const { language, text } = useLanguage();
  const english = language === "en";
  const { state, ready, toast, save } = useRoadmapState();
  const [dateError, setDateError] = useState("");
  const today = useToday();
  const planSettings = state.plans[scholarship.id];
  const deadline = planSettings ? planSettings.dl : scholarship.dl;
  const hours = planSettings?.hrs ?? 5;
  const checks = useMemo(
    () => state.checks[scholarship.id] ?? {},
    [state.checks, scholarship.id],
  );
  const daysLeft = today ? daysUntil(deadline, today) : null;
  const allDocumentsDone = scholarship.docs.every((doc) => checks[doc.n]);
  const planActive = Boolean(planSettings);
  const steps = useMemo(
    () =>
      planActive && today && daysLeft !== null && daysLeft > 0
        ? buildPlan(scholarship, deadline, today, hours, checks)
        : [],
    [planActive, scholarship, deadline, today, hours, checks, daysLeft],
  );
  const tightSteps = steps.filter((step) => step.compressed && step.id !== "final-check");
  const totalEstimatedHours = scholarship.docs.length * 2;
  const estimatedWeeks = Math.max(1, Math.ceil(totalEstimatedHours / hours));
  const nextStep = steps.find((step) => step.status !== "selesai") ?? steps[steps.length - 1];

  function persistCheck(checkKey: string, checked: boolean) {
    const nextChecks = { ...checks, [checkKey]: checked };
    save({
      ...state,
      checks: { ...state.checks, [scholarship.id]: nextChecks },
    });
  }

  function createPlan() {
    if (!isValidISODate(deadline)) {
      setDateError(text("Pilih tenggat yang valid.", "Choose a valid deadline."));
      return;
    }
    if (!today) return;
    setDateError("");
    save({
      ...state,
      plans: {
        ...state.plans,
        [scholarship.id]: { dl: deadline, hrs: hours, updatedAt: new Date().toISOString() },
      },
    });
  }

  function changeDeadline(value: string) {
    setDateError(
      !value || !isValidISODate(value)
        ? text("Tenggat kosong atau tidak valid. Pilih tanggal yang benar.", "Deadline is empty or invalid. Choose a valid date.")
        : "",
    );
    save({
      ...state,
      plans: {
        ...state.plans,
        [scholarship.id]: { dl: value, hrs: hours, updatedAt: new Date().toISOString() },
      },
    });
  }

  function changeHours(value: number) {
    save({
      ...state,
      plans: {
        ...state.plans,
        [scholarship.id]: { dl: deadline, hrs: value, updatedAt: new Date().toISOString() },
      },
    });
  }

  const weekLabels = ["Minggu ini", "Minggu depan"];

  return (
    <section className="roadmap-section" id={`peta-${scholarship.id}`} aria-labelledby={`roadmap-title-${scholarship.id}`}>
      <div className="roadmap-heading">
        <div>
          <p className="eyebrow">{text("Persiapan / Peta jalan", "Preparation / Roadmap")}</p>
          <h2 id={`roadmap-title-${scholarship.id}`}>{text("Rencanakan dari tenggat", "Plan around your deadline")}</h2>
        </div>
        <a className="roadmap-action" href="#roadmap-controls">
          {text("Buat peta jalan", "Create roadmap")}
        </a>
      </div>

      <div className="roadmap-checklist">
        <h3>{text("Berkas persiapan", "Application documents")}</h3>
        <p>{text("Centang berkas yang sudah siap. Status ini dipakai di checklist dan peta jalan.", "Check off documents as you prepare them. This status is used in your checklist and roadmap.")}</p>
        <ul>
          {scholarship.docs.map((doc) => (
            <li key={doc.n}>
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(checks[doc.n])}
                  onChange={(event) => persistCheck(doc.n, event.target.checked)}
                  disabled={!ready}
                />
                <span>{doc.n}</span>
                <small>{doc.d} hari kerja</small>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div className="roadmap-controls" id="roadmap-controls">
        <div className="roadmap-control">
          <label htmlFor={`deadline-${scholarship.id}`}>{text("Tenggat pendaftaran", "Application deadline")}</label>
          <input
            id={`deadline-${scholarship.id}`}
            type="date"
            value={deadline}
            onChange={(event) => changeDeadline(event.target.value)}
            aria-describedby={`deadline-note-${scholarship.id} deadline-error-${scholarship.id}`}
          />
          <small id={`deadline-note-${scholarship.id}`}>
            {text("Tenggat perkiraan. Cek situs resmi dan ubah kalau berbeda.", "This is an estimated deadline. Check the official site and update it if needed.")}
          </small>
          <small className="roadmap-error" id={`deadline-error-${scholarship.id}`} role="alert">
            {dateError}
          </small>
        </div>
        <div className="roadmap-control">
          <label htmlFor={`hours-${scholarship.id}`}>
            {text("Berapa jam per minggu kamu bisa mengerjakan ini?", "How many hours per week can you work on this?")}
          </label>
          <select
            id={`hours-${scholarship.id}`}
            value={hours}
            onChange={(event) => changeHours(Number(event.target.value))}
          >
            {[2, 5, 10].map((value) => (
              <option key={value} value={value}>
                {english ? `${value} hours per week` : `${value} jam per minggu`}
              </option>
            ))}
          </select>
        </div>
        <p className="roadmap-workload">
          {english
            ? `Estimated effort: ${totalEstimatedHours} hours, about ${estimatedWeeks} weeks at your selected pace (assuming 2 focused hours per document; institution processing times are separate).`
            : `Perkiraan fokus: ${totalEstimatedHours} jam, sekitar ${estimatedWeeks} minggu pada pilihanmu (asumsi 2 jam fokus per berkas; waktu proses instansi tetap mengikuti perkiraan dokumen).`}
        </p>
        <button className="roadmap-action" type="button" onClick={createPlan} disabled={!ready}>
          {planActive ? text("Perbarui peta jalan", "Update roadmap") : text("Susun peta jalan", "Build roadmap")}
        </button>
      </div>

      {planActive && !today ? (
        <p role="status">{text("Memuat peta jalan…", "Loading roadmap…")}</p>
      ) : planActive && daysLeft !== null && daysLeft <= 0 ? (
        <div className="roadmap-expired" role="status">
          <h3>{text("Tenggat ini sudah lewat. Coba lihat peluang lain yang masih terbuka", "This deadline has passed. Explore other open opportunities.")}</h3>
          <Link className="roadmap-action" href="/">
            {text("Kembali ke beranda", "Back to Home")}
          </Link>
        </div>
      ) : planActive && daysLeft === null ? (
        <p className="roadmap-error" role="alert">{text("Tenggat kosong atau tidak valid. Pilih tanggal yang benar.", "Deadline is empty or invalid. Choose a valid date.")}</p>
      ) : planActive ? (
        <div className="roadmap-results">
          <div className="roadmap-summary">
            <strong>
              {daysLeft === 0 ? text("Tenggat hari ini", "Deadline is today") : english ? `${daysLeft} days until deadline` : `${daysLeft} hari lagi sampai tenggat`}
            </strong>
            <div className="roadmap-progress">
              <div
                className="roadmap-progress-bar"
                role="progressbar"
                aria-label={text("Kesiapan berkas", "Document readiness")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressFor(scholarship, checks)}
              >
                <span style={{ width: `${progressFor(scholarship, checks)}%` }} />
              </div>
              <span>{progressFor(scholarship, checks)}% {text("siap", "ready")}</span>
            </div>
            <p>
              {text("Langkah berikutnya:", "Next step:")} <b>{nextStep ? stepLabel(nextStep.name, english) : text("Cek ulang dan kirim pendaftaran", "Review and submit application")}</b>
            </p>
          </div>

          {allDocumentsDone && (
            <p className="roadmap-congrats" role="status">
              {text("Hebat, semua berkas sudah dicentang. Tinggal cek ulang dan kirim.", "Great work—every document is ready. Review and submit your application.")}
            </p>
          )}

          {tightSteps.length > 0 && (
            <div className="roadmap-warning" role="status">
              <h3>{text("Waktunya mepet", "The deadline is tight")}</h3>
              <p>
                {text("Berkas berisiko: ", "At-risk documents: ")}{Array.from(new Set(tightSteps.map((step) => stepLabel(step.name, english)))).join(", ")}.
                {" "}{text("Jadwal dipadatkan mulai hari ini. Pertimbangkan meminta bantuan mentor untuk meninjau berkas penting.", "The schedule is compressed starting today. Consider asking a mentor to review important documents.")}
              </p>
            </div>
          )}

          <ol className="roadmap-timeline" aria-label={text("Jadwal persiapan beasiswa", "Scholarship preparation schedule")}>
            {steps.map((step, index) => {
              const previous = steps[index - 1];
              const showWeek = !previous || previous.week !== step.week;
              const weekLabel = english
                ? (step.week === 1 ? "This week" : step.week === 2 ? "Next week" : `Week ${step.week}`)
                : weekLabels[step.week - 1] ?? `Minggu ${step.week}`;
              return (
                <li
                  className={`roadmap-step status-${step.status.replace(" ", "-")}`}
                  key={step.id}
                  aria-current={step.status === "hari ini" ? "step" : undefined}
                >
                  {showWeek && <h3 className="roadmap-week">{weekLabel}</h3>}
                  <article className="roadmap-step-card">
                    <div className="roadmap-step-top">
                      <h4>{stepLabel(step.name, english)}</h4>
                      <span className={`roadmap-badge badge-${step.status.replace(" ", "-")}`}>
                        {statusLabel(step.status, english)}
                      </span>
                    </div>
                    <p className="roadmap-dates">
                      {text("Mulai", "Start")} {formatDate(step.startISO, language)} · {text("Target selesai", "Target completion")} {formatDate(step.targetISO, language)}
                    </p>
                    <p>{stepTip(step.tip, english)}</p>
                    {step.compressed && <p className="roadmap-compressed">{text("Jadwal dimampatkan", "Schedule compressed")}</p>}
                    <div className="roadmap-step-actions">
                      <label className="roadmap-complete">
                        <input
                          type="checkbox"
                          checked={Boolean(checks[step.checkKey])}
                          onChange={(event) => persistCheck(step.checkKey, event.target.checked)}
                          disabled={!ready}
                        />
                        {text("Sudah selesai", "Completed")}
                      </label>
                      <a href={calendarUrl(step)} target="_blank" rel="noopener">
                        {text("Tambah ke kalender", "Add to calendar")}
                      </a>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <p className="roadmap-hint">
          {text("Atur tenggat dan waktu luangmu, lalu susun jadwal agar berkas siap sebelum hari kirim.", "Set your deadline and available time, then build a schedule to prepare documents before you submit.")}
        </p>
      )}
      <Toast message={toast} />
    </section>
  );
}

export function RoadmapTasks({ scholarships }: { scholarships: Scholarship[] }) {
  const { language, text } = useLanguage();
  const { state, ready } = useRoadmapState();
  const today = useToday();
  const tasks = useMemo(() => {
    if (!ready || !today) return { due: [], next: null as { scholarship: Scholarship; step: RoadmapStep } | null };
    const allSteps = scholarships.flatMap((scholarship) => {
      const settings = state.plans[scholarship.id];
      if (!settings || (daysUntil(settings.dl, today) ?? -1) <= 0) return [];
      return buildPlan(
        scholarship,
        settings.dl,
        today,
        settings.hrs,
        state.checks[scholarship.id] ?? {},
      ).map((step) => ({ scholarship, step }));
    });
    const due = allSteps.filter(
      ({ step }) => step.status === "hari ini" || step.status === "terlambat",
    );
    const next =
      allSteps
        .filter(({ step }) => step.status === "terjadwal")
        .sort((a, b) => a.step.startISO.localeCompare(b.step.startISO))[0] ?? null;
    return { due, next };
  }, [ready, scholarships, state, today]);

  return (
    <section className="roadmap-dashboard-card" aria-labelledby="today-tasks-title">
      <p className="eyebrow">{text("Pengingat / Hari ini", "Reminders / Today")}</p>
      <h2 id="today-tasks-title">{text("Tugas hari ini", "Today's tasks")}</h2>
      {!ready ? (
        <p role="status">{text("Memuat peta jalan…", "Loading roadmap…")}</p>
      ) : tasks.due.length ? (
        <ul>
          {tasks.due.map(({ scholarship, step }) => (
            <li key={`${scholarship.id}-${step.id}`}>
              <Link href={`/beasiswa/${scholarship.id}#peta-${scholarship.id}`}>
                <strong>{step.name}</strong>
                <span>{scholarship.title} · {statusLabel(step.status, language === "en")}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p>{text("Tidak ada tugas hari ini.", "No tasks for today.")}</p>
          {tasks.next ? (
            <p>
              {text("Langkah terdekat:", "Next step:")}{" "}
              <Link href={`/beasiswa/${tasks.next.scholarship.id}#peta-${tasks.next.scholarship.id}`}>
                {stepLabel(tasks.next.step.name, language === "en")} — {tasks.next.scholarship.title}
              </Link>
              {" "}({formatDate(tasks.next.step.startISO, language)}).
            </p>
          ) : (
            <p>{text("Buat peta jalan dari halaman overview beasiswa yang kamu pilih.", "Create a roadmap from the overview of a scholarship you choose.")}</p>
          )}
        </>
      )}
    </section>
  );
}

export function RoadmapDashboard({ scholarships }: { scholarships: Scholarship[] }) {
  const { language, text } = useLanguage();
  const { state, ready, toast, save } = useRoadmapState();
  const today = useToday();
  const plans = scholarships.filter((scholarship) => state.plans[scholarship.id]);

  function deletePlan(id: string) {
    const remainingPlans = { ...state.plans };
    delete remainingPlans[id];
    save({ ...state, plans: remainingPlans });
  }

  return (
    <section className="roadmap-dashboard-card roadmap-active" aria-labelledby="active-roadmaps-title">
      <p className="eyebrow">{text("Dasbor / Persiapan", "Dashboard / Preparation")}</p>
      <h2 id="active-roadmaps-title">{text("Peta jalan aktif", "Active roadmaps")}</h2>
      {!ready ? (
        <p role="status">{text("Memuat peta jalan…", "Loading roadmap…")}</p>
      ) : plans.length ? (
        <ul>
          {plans.map((scholarship) => {
            const settings = state.plans[scholarship.id];
            const checks = state.checks[scholarship.id] ?? {};
            const progress = progressFor(scholarship, checks);
            return (
              <li key={scholarship.id}>
                <div>
                  <Link href={`/beasiswa/${scholarship.id}#peta-${scholarship.id}`}>
                    <strong>{scholarship.title}</strong>
                  </Link>
                  <span>
                    {language === "en"
                      ? `${Math.max(0, daysUntil(settings.dl, today) ?? 0)} days left · ${progress}% ready`
                      : `${Math.max(0, daysUntil(settings.dl, today) ?? 0)} hari lagi · ${progress}% siap`}
                  </span>
                  <div className="roadmap-progress">
                    <div className="roadmap-progress-bar" role="presentation">
                      <span style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
                <button type="button" onClick={() => deletePlan(scholarship.id)}>
                  {text("Hapus peta jalan", "Delete roadmap")}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>{text("Belum ada peta jalan. Pilih beasiswa dan buat jadwal dari halaman overview.", "No roadmaps yet. Choose a scholarship and create a schedule from its overview page.")}</p>
      )}
      <Toast message={toast} />
    </section>
  );
}

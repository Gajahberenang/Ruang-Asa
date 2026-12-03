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

function todayISO(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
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
  const [state, setState] = useState<ProgressState>(EMPTY_PROGRESS);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const refresh = () => {
      try {
        setState(readProgressState());
      } catch {
        setToast("Data tersimpan tidak dapat dibaca. Data tidak diubah.");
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
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const save = useCallback((next: ProgressState) => {
    try {
      setState(writeProgressState(next));
      setToast("Perubahan tersimpan.");
    } catch {
      setState(next);
      setToast("Perubahan belum tersimpan. Periksa ruang penyimpanan browser.");
    }
  }, []);

  return { state, ready, toast, save };
}

function formatDate(iso: string): string {
  if (!isValidISODate(iso)) return "Tanggal belum diatur";
  return new Intl.DateTimeFormat("id-ID", {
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
      setDateError("Pilih tenggat yang valid.");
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
        ? "Tenggat kosong atau tidak valid. Pilih tanggal yang benar."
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
          <p className="eyebrow">Persiapan / Peta jalan</p>
          <h2 id={`roadmap-title-${scholarship.id}`}>Rencanakan dari tenggat</h2>
        </div>
        <a className="roadmap-action" href="#roadmap-controls">
          Buat peta jalan
        </a>
      </div>

      <div className="roadmap-checklist">
        <h3>Berkas persiapan</h3>
        <p>Centang berkas yang sudah siap. Status ini dipakai di checklist dan peta jalan.</p>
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
          <label htmlFor={`deadline-${scholarship.id}`}>Tenggat pendaftaran</label>
          <input
            id={`deadline-${scholarship.id}`}
            type="date"
            value={deadline}
            onChange={(event) => changeDeadline(event.target.value)}
            aria-describedby={`deadline-note-${scholarship.id} deadline-error-${scholarship.id}`}
          />
          <small id={`deadline-note-${scholarship.id}`}>
            Tenggat perkiraan. Cek situs resmi dan ubah kalau berbeda.
          </small>
          <small className="roadmap-error" id={`deadline-error-${scholarship.id}`} role="alert">
            {dateError}
          </small>
        </div>
        <div className="roadmap-control">
          <label htmlFor={`hours-${scholarship.id}`}>
            Berapa jam per minggu kamu bisa mengerjakan ini?
          </label>
          <select
            id={`hours-${scholarship.id}`}
            value={hours}
            onChange={(event) => changeHours(Number(event.target.value))}
          >
            {[2, 5, 10].map((value) => (
              <option key={value} value={value}>
                {value} jam per minggu
              </option>
            ))}
          </select>
        </div>
        <p className="roadmap-workload">
          Perkiraan fokus: {totalEstimatedHours} jam, sekitar {estimatedWeeks} minggu pada pilihanmu
          (asumsi 2 jam fokus per berkas; waktu proses instansi tetap mengikuti perkiraan dokumen).
        </p>
        <button className="roadmap-action" type="button" onClick={createPlan} disabled={!ready}>
          {planActive ? "Perbarui peta jalan" : "Susun peta jalan"}
        </button>
      </div>

      {planActive && !today ? (
        <p role="status">Memuat peta jalan…</p>
      ) : planActive && daysLeft !== null && daysLeft <= 0 ? (
        <div className="roadmap-expired" role="status">
          <h3>Tenggat ini sudah lewat. Coba lihat peluang lain yang masih terbuka</h3>
          <Link className="roadmap-action" href="/">
            Kembali ke beranda
          </Link>
        </div>
      ) : planActive && daysLeft === null ? (
        <p className="roadmap-error" role="alert">Tenggat kosong atau tidak valid. Pilih tanggal yang benar.</p>
      ) : planActive ? (
        <div className="roadmap-results">
          <div className="roadmap-summary">
            <strong>
              {daysLeft === 0 ? "Tenggat hari ini" : `${daysLeft} hari lagi sampai tenggat`}
            </strong>
            <div className="roadmap-progress">
              <div
                className="roadmap-progress-bar"
                role="progressbar"
                aria-label="Kesiapan berkas"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressFor(scholarship, checks)}
              >
                <span style={{ width: `${progressFor(scholarship, checks)}%` }} />
              </div>
              <span>{progressFor(scholarship, checks)}% siap</span>
            </div>
            <p>
              Langkah berikutnya: <b>{nextStep?.name ?? "Cek ulang dan kirim pendaftaran"}</b>
            </p>
          </div>

          {allDocumentsDone && (
            <p className="roadmap-congrats" role="status">
              Hebat, semua berkas sudah dicentang. Tinggal cek ulang dan kirim.
            </p>
          )}

          {tightSteps.length > 0 && (
            <div className="roadmap-warning" role="status">
              <h3>Waktunya mepet</h3>
              <p>
                Berkas berisiko: {Array.from(new Set(tightSteps.map((step) => step.name))).join(", ")}.
                Jadwal dipadatkan mulai hari ini. Pertimbangkan meminta bantuan mentor untuk meninjau
                berkas penting.
              </p>
            </div>
          )}

          <ol className="roadmap-timeline" aria-label="Jadwal persiapan beasiswa">
            {steps.map((step, index) => {
              const previous = steps[index - 1];
              const showWeek = !previous || previous.week !== step.week;
              const weekLabel = weekLabels[step.week - 1] ?? `Minggu ${step.week}`;
              return (
                <li
                  className={`roadmap-step status-${step.status.replace(" ", "-")}`}
                  key={step.id}
                  aria-current={step.status === "hari ini" ? "step" : undefined}
                >
                  {showWeek && <h3 className="roadmap-week">{weekLabel}</h3>}
                  <article className="roadmap-step-card">
                    <div className="roadmap-step-top">
                      <h4>{step.name}</h4>
                      <span className={`roadmap-badge badge-${step.status.replace(" ", "-")}`}>
                        {step.status}
                      </span>
                    </div>
                    <p className="roadmap-dates">
                      Mulai {formatDate(step.startISO)} · Target selesai {formatDate(step.targetISO)}
                    </p>
                    <p>{step.tip}</p>
                    {step.compressed && <p className="roadmap-compressed">Jadwal dimampatkan</p>}
                    <div className="roadmap-step-actions">
                      <label className="roadmap-complete">
                        <input
                          type="checkbox"
                          checked={Boolean(checks[step.checkKey])}
                          onChange={(event) => persistCheck(step.checkKey, event.target.checked)}
                          disabled={!ready}
                        />
                        Sudah selesai
                      </label>
                      <a href={calendarUrl(step)} target="_blank" rel="noopener">
                        Tambah ke kalender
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
          Atur tenggat dan waktu luangmu, lalu susun jadwal agar berkas siap sebelum hari kirim.
        </p>
      )}
      <Toast message={toast} />
    </section>
  );
}

export function RoadmapTasks({ scholarships }: { scholarships: Scholarship[] }) {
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
      <p className="eyebrow">Pengingat / Hari ini</p>
      <h2 id="today-tasks-title">Tugas hari ini</h2>
      {!ready ? (
        <p role="status">Memuat peta jalan…</p>
      ) : tasks.due.length ? (
        <ul>
          {tasks.due.map(({ scholarship, step }) => (
            <li key={`${scholarship.id}-${step.id}`}>
              <Link href={`/beasiswa/${scholarship.id}#peta-${scholarship.id}`}>
                <strong>{step.name}</strong>
                <span>{scholarship.title} · {step.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p>Tidak ada tugas hari ini.</p>
          {tasks.next ? (
            <p>
              Langkah terdekat:{" "}
              <Link href={`/beasiswa/${tasks.next.scholarship.id}#peta-${tasks.next.scholarship.id}`}>
                {tasks.next.step.name} — {tasks.next.scholarship.title}
              </Link>
              {" "}({formatDate(tasks.next.step.startISO)}).
            </p>
          ) : (
            <p>Buat peta jalan dari halaman overview beasiswa yang kamu pilih.</p>
          )}
        </>
      )}
    </section>
  );
}

export function RoadmapDashboard({ scholarships }: { scholarships: Scholarship[] }) {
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
      <p className="eyebrow">Dasbor / Persiapan</p>
      <h2 id="active-roadmaps-title">Peta jalan aktif</h2>
      {!ready ? (
        <p role="status">Memuat peta jalan…</p>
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
                    {Math.max(0, daysUntil(settings.dl, today) ?? 0)} hari lagi · {progress}% siap
                  </span>
                  <div className="roadmap-progress">
                    <div className="roadmap-progress-bar" role="presentation">
                      <span style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
                <button type="button" onClick={() => deletePlan(scholarship.id)}>
                  Hapus peta jalan
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>Belum ada peta jalan. Pilih beasiswa dan buat jadwal dari halaman overview.</p>
      )}
      <Toast message={toast} />
    </section>
  );
}

import type { ScholarshipDocument } from "@/lib/scholarships";

export type StepStatus = "selesai" | "hari ini" | "terlambat" | "terjadwal";

export type RoadmapStep = {
  id: string;
  name: string;
  startISO: string;
  targetISO: string;
  tip: string;
  checkKey: string;
  status: StepStatus;
  compressed: boolean;
  week: number;
};

type RoadmapOpportunity = {
  docs: ScholarshipDocument[];
};

export type RoadmapChecks = Record<string, boolean>;

function parseISO(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === value ? date : null;
}

function toISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addCalendarDays(iso: string, days: number): string {
  const date = parseISO(iso);
  if (!date) return iso;
  date.setUTCDate(date.getUTCDate() + days);
  return toISO(date);
}

function addWorkingDays(iso: string, days: number): string {
  const date = parseISO(iso);
  if (!date) return iso;
  const direction = Math.sign(days);
  let remaining = Math.abs(days);
  while (remaining > 0) {
    date.setUTCDate(date.getUTCDate() + direction);
    const weekday = date.getUTCDay();
    if (weekday !== 0 && weekday !== 6) remaining -= 1;
  }
  return toISO(date);
}

function previousWeekday(iso: string): string {
  const date = parseISO(iso);
  while (date && (date.getUTCDay() === 0 || date.getUTCDay() === 6)) {
    date.setUTCDate(date.getUTCDate() - 1);
  }
  return date ? toISO(date) : iso;
}

function isBefore(left: string, right: string): boolean {
  return left < right;
}

function statusFor(
  startISO: string,
  todayISO: string,
  checkKey: string,
  checks: RoadmapChecks,
): StepStatus {
  if (checks[checkKey]) return "selesai";
  if (startISO === todayISO) return "hari ini";
  if (isBefore(startISO, todayISO)) return "terlambat";
  return "terjadwal";
}

export function isValidISODate(value: string): boolean {
  return parseISO(value) !== null;
}

export function daysUntil(deadlineISO: string, todayISO: string): number | null {
  const deadline = parseISO(deadlineISO);
  const today = parseISO(todayISO);
  if (!deadline || !today) return null;
  return Math.round((deadline.getTime() - today.getTime()) / 86_400_000);
}

export function buildPlan(
  opp: RoadmapOpportunity,
  deadlineISO: string,
  todayISO: string,
  hoursPerWeek: number,
  checks: RoadmapChecks = {},
): RoadmapStep[] {
  const deadline = parseISO(deadlineISO);
  const today = parseISO(todayISO);
  if (!deadline || !today || deadline <= today) return [];

  const bufferISO = addCalendarDays(deadlineISO, -3);
  const docs = [...opp.docs].sort((a, b) => b.d - a.d);
  const allDocumentsDone = docs.every((doc) => checks[doc.n]);
  const finalCheck: Omit<RoadmapStep, "week"> = {
    id: "final-check",
    name: allDocumentsDone
      ? "Cek ulang dan kirim pendaftaran"
      : "Cek ulang semua berkas dan kirim pendaftaran",
    startISO: bufferISO,
    targetISO: bufferISO,
    tip: "Cocokkan semua berkas dengan panduan resmi, lalu simpan bukti pengiriman.",
    checkKey: "__submit__",
    status: statusFor(bufferISO, todayISO, "__submit__", checks),
    compressed: false,
  };

  if (allDocumentsDone) {
    return [{ ...finalCheck, week: Math.max(1, Math.floor((daysUntil(bufferISO, todayISO) ?? 0) / 7) + 1) }];
  }

  const work: Array<Omit<RoadmapStep, "week" | "status">> = docs.map((doc) => {
    const startISO = addWorkingDays(bufferISO, -Math.max(1, doc.d));
    const targetISO = previousWeekday(addWorkingDays(startISO, Math.max(1, doc.d)));
    return {
      id: `doc-${doc.n}`,
      name: doc.n,
      startISO,
      targetISO,
      tip: doc.tip,
      checkKey: doc.n,
      compressed: false,
    };
  });

  const essay = docs.find((doc) => /esai/i.test(doc.n));
  if (essay) {
    const essayStart = addWorkingDays(bufferISO, -Math.max(1, essay.d));
    const essayEnd = previousWeekday(addWorkingDays(essayStart, Math.max(1, essay.d)));
    work.push({
      id: "mentor-essay",
      name: "Minta masukan mentor untuk esai",
      startISO: essayEnd,
      targetISO: essayEnd,
      tip: "Kirim draf dan pertanyaan spesifik agar masukan mentor lebih mudah ditindaklanjuti.",
      checkKey: "__mentor_essay__",
      compressed: false,
    });

    if (!docs.some((doc) => /rekomendasi/i.test(doc.n))) {
      const recommendationISO = previousWeekday(addCalendarDays(bufferISO, -7));
      work.push({
        id: "recommendation",
        name: "Minta surat rekomendasi",
        startISO: recommendationISO,
        targetISO: recommendationISO,
        tip: "Sertakan panduan beasiswa, tenggat, dan ringkasan tujuan kepada pemberi rekomendasi.",
        checkKey: "__recommendation__",
        compressed: false,
      });
    }
  }

  work.sort(
    (a, b) =>
      a.startISO.localeCompare(b.startISO) ||
      (docs.find((doc) => doc.n === b.checkKey)?.d ?? 0) -
        (docs.find((doc) => doc.n === a.checkKey)?.d ?? 0),
  );

  const estimatedHours = work.length * 2;
  const availableWeeks = Math.max(1, Math.ceil((daysUntil(bufferISO, todayISO) ?? 0) / 7));
  const estimatedWeeks = Math.ceil(estimatedHours / Math.max(1, hoursPerWeek));
  const isTight =
    work.some((step) => isBefore(step.startISO, todayISO)) ||
    estimatedWeeks > availableWeeks;
  if (isTight) {
    const availableDays: string[] = [];
    for (let cursor = todayISO; isBefore(cursor, bufferISO); cursor = addCalendarDays(cursor, 1)) {
      const date = parseISO(cursor);
      if (date && date.getUTCDay() !== 0 && date.getUTCDay() !== 6) {
        availableDays.push(cursor);
      }
      if (cursor === bufferISO) break;
    }
    if (availableDays.length === 0) availableDays.push(todayISO);
    work.forEach((step, index) => {
      const compactDate = availableDays[Math.min(index, availableDays.length - 1)];
      step.startISO = compactDate;
      step.targetISO = compactDate;
      step.compressed = true;
    });
  }

  const steps = work.map((step) => ({
    ...step,
    status: statusFor(step.startISO, todayISO, step.checkKey, checks),
    week: Math.max(1, Math.floor((daysUntil(step.startISO, todayISO) ?? 0) / 7) + 1),
  }));
  steps.push({
    ...finalCheck,
    week: Math.max(1, Math.floor((daysUntil(bufferISO, todayISO) ?? 0) / 7) + 1),
  });
  return steps;
}

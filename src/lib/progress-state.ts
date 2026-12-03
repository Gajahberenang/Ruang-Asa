export type SavedPlan = {
  dl: string;
  hrs: number;
  updatedAt?: string;
};

export type ProgressState = {
  checks: Record<string, Record<string, boolean>>;
  plans: Record<string, SavedPlan>;
  updatedAt?: string;
  [key: string]: unknown;
};

export const PROGRESS_STORAGE_KEY = "ruang-asa-progress";
export const PROGRESS_EVENT = "ruang-asa:state-updated";

export const EMPTY_PROGRESS: ProgressState = {
  kw: "",
  chips: [],
  checks: {},
  plans: {},
  filter: {},
};

export function readProgressState(): ProgressState {
  const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
  if (!raw) return EMPTY_PROGRESS;

  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Format data tersimpan tidak sesuai.");
  }
  const value = parsed as Record<string, unknown>;
  const checks: ProgressState["checks"] = {};
  const plans: ProgressState["plans"] = {};

  if (value.checks && typeof value.checks === "object") {
    for (const [id, rawChecks] of Object.entries(value.checks)) {
      if (Array.isArray(rawChecks)) {
        checks[id] = Object.fromEntries(
          rawChecks
            .filter((name): name is string => typeof name === "string")
            .map((name) => [name, true]),
        );
      } else if (rawChecks && typeof rawChecks === "object") {
        checks[id] = Object.fromEntries(
          Object.entries(rawChecks).filter(
            (entry): entry is [string, boolean] => typeof entry[1] === "boolean",
          ),
        );
      }
    }
  }

  if (value.plans && typeof value.plans === "object") {
    for (const [id, rawPlan] of Object.entries(value.plans)) {
      if (!rawPlan || typeof rawPlan !== "object") continue;
      const plan = rawPlan as Record<string, unknown>;
      plans[id] = {
        dl: typeof plan.dl === "string" ? plan.dl : "",
        hrs: [2, 5, 10].includes(Number(plan.hrs)) ? Number(plan.hrs) : 5,
        ...(typeof plan.updatedAt === "string" ? { updatedAt: plan.updatedAt } : {}),
      };
    }
  }

  return {
    ...value,
    kw: typeof value.kw === "string" ? value.kw : "",
    chips: Array.isArray(value.chips) ? value.chips : [],
    checks,
    plans,
    filter:
      value.filter && typeof value.filter === "object" && !Array.isArray(value.filter)
        ? value.filter
        : {},
  } as ProgressState;
}

export function writeProgressState(state: ProgressState): ProgressState {
  const next = {
    ...EMPTY_PROGRESS,
    ...state,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(PROGRESS_EVENT));
  return next;
}

export function hasProgress(state: ProgressState): boolean {
  const checksPresent = Object.values(state.checks).some((checks) =>
    Object.values(checks).some(Boolean),
  );
  const filterPresent =
    state.filter &&
    typeof state.filter === "object" &&
    Object.entries(state.filter).some(
      ([key, value]) => key !== "field" || value !== "Semua bidang",
    );
  return (
    checksPresent ||
    Object.keys(state.plans).length > 0 ||
    (typeof state.kw === "string" && state.kw.trim().length > 0) ||
    (Array.isArray(state.chips) && state.chips.length > 0) ||
    Boolean(filterPresent) ||
    (Array.isArray(state.bookings) && state.bookings.length > 0)
  );
}

function timestamp(value: unknown, fallback: string): number {
  if (typeof value !== "string") return Date.parse(fallback) || 0;
  return Date.parse(value) || Date.parse(fallback) || 0;
}

export function mergeProgressState(
  local: ProgressState,
  cloud: ProgressState,
  cloudUpdatedAt: string,
): ProgressState {
  const localUpdatedAt = typeof local.updatedAt === "string" ? local.updatedAt : "";
  const cloudVersion =
    typeof cloud.updatedAt === "string" && cloud.updatedAt
      ? cloud.updatedAt
      : cloudUpdatedAt;
  const localIsNewer =
    timestamp(local.updatedAt, localUpdatedAt) >= timestamp(cloud.updatedAt, cloudUpdatedAt);
  const merged: ProgressState = {
    ...(localIsNewer ? cloud : local),
    ...(localIsNewer ? local : cloud),
    checks: {},
    plans: {},
    updatedAt: new Date().toISOString(),
  };

  const checkIds = new Set([...Object.keys(local.checks), ...Object.keys(cloud.checks)]);
  for (const id of checkIds) {
    const localChecks = local.checks[id] ?? {};
    const cloudChecks = cloud.checks[id] ?? {};
    const keys = new Set([...Object.keys(localChecks), ...Object.keys(cloudChecks)]);
    merged.checks[id] = Object.fromEntries(
      Array.from(keys, (key) => [key, Boolean(localChecks[key] || cloudChecks[key])]),
    );
  }

  const planIds = new Set([...Object.keys(local.plans), ...Object.keys(cloud.plans)]);
  for (const id of planIds) {
    const localPlan = local.plans[id];
    const cloudPlan = cloud.plans[id];
    if (!localPlan) merged.plans[id] = cloudPlan;
    else if (!cloudPlan) merged.plans[id] = localPlan;
    else {
      const localTime = timestamp(localPlan.updatedAt, localUpdatedAt);
      const cloudTime = timestamp(cloudPlan.updatedAt, cloudVersion);
      merged.plans[id] = localTime >= cloudTime ? localPlan : cloudPlan;
    }
  }

  return merged;
}

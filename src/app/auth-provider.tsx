"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  EMPTY_PROGRESS,
  PROGRESS_EVENT,
  hasProgress,
  mergeProgressState,
  readProgressState,
  writeProgressState,
  type ProgressState,
} from "@/lib/progress-state";

export type PublicSupabaseConfig = { url: string; anonKey: string };
export type Profile = {
  user_id: string;
  nama: string;
  jurusan: string;
  semester: number | null;
};

type SyncStatus = "Lokal" | "Tersimpan" | "Belum tersinkron" | "Menyinkronkan";

type AuthContextValue = {
  supabase: ReturnType<typeof createBrowserClient> | null;
  user: User | null;
  profile: Profile | null;
  syncStatus: SyncStatus;
  toast: string;
  showToast: (message: string) => void;
  updateProfile: (values: Omit<Profile, "user_id">) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function normalizeCloudState(value: unknown): ProgressState {
  if (!isRecord(value)) return EMPTY_PROGRESS;
  const checks: ProgressState["checks"] = {};
  const plans: ProgressState["plans"] = {};

  if (isRecord(value.checks)) {
    for (const [id, raw] of Object.entries(value.checks)) {
      if (isRecord(raw)) {
        checks[id] = Object.fromEntries(
          Object.entries(raw).filter(
            (entry): entry is [string, boolean] => typeof entry[1] === "boolean",
          ),
        );
      }
    }
  }

  if (isRecord(value.plans)) {
    for (const [id, raw] of Object.entries(value.plans)) {
      if (!isRecord(raw)) continue;
      plans[id] = {
        dl: typeof raw.dl === "string" ? raw.dl : "",
        hrs: [2, 5, 10].includes(Number(raw.hrs)) ? Number(raw.hrs) : 5,
        ...(typeof raw.updatedAt === "string" ? { updatedAt: raw.updatedAt } : {}),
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
      isRecord(value.filter) ? value.filter : {},
  } as ProgressState;
}

async function uploadProgress(
  supabase: ReturnType<typeof createBrowserClient>,
  userId: string,
  state: ProgressState,
): Promise<void> {
  const { error } = await supabase.from("user_state").upsert(
    {
      user_id: userId,
      state,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw error;
}

export function AuthProvider({
  config,
  children,
}: {
  config: PublicSupabaseConfig | null;
  children: ReactNode;
}) {
  const supabase = useMemo(() => {
    if (!config) return null;
    try {
      return createBrowserClient(config.url, config.anonKey);
    } catch {
      return null;
    }
  }, [config]);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("Lokal");
  const [toast, setToast] = useState("");
  const [importCandidate, setImportCandidate] = useState<ProgressState | null>(null);
  const syncEnabled = useRef(false);
  const pendingState = useRef<ProgressState | null>(null);
  const router = useRouter();
  const userId = user?.id;
  const metadata = user?.user_metadata;
  const profileName =
    typeof metadata?.nama === "string" ? metadata.nama : "";
  const profileMajor =
    typeof metadata?.jurusan === "string" ? metadata.jurusan : "";
  const semesterMetadata = metadata?.semester;
  const profileSemester =
    typeof semesterMetadata === "number" &&
    Number.isInteger(semesterMetadata) &&
    semesterMetadata > 0
      ? semesterMetadata
      : null;

  const showToast = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!supabase) {
      if (config) {
        const timer = window.setTimeout(
          () => setToast("Tidak bisa terhubung. Datamu aman di HP ini."),
          0,
        );
        return () => window.clearTimeout(timer);
      }
      return;
    }
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      if (event === "SIGNED_OUT") {
        setProfile(null);
        syncEnabled.current = false;
        pendingState.current = null;
        setSyncStatus("Lokal");
      }
    });

    void supabase.auth.getSession().then(({ data: sessionData, error }) => {
      if (!active) return;
      if (error) {
        setSyncStatus("Belum tersinkron");
        setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      } else {
        setUser(sessionData.session?.user ?? null);
      }
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase, config]);

  useEffect(() => {
    const client = supabase;
    const accountUserId = userId;
    if (!client || !accountUserId) return;
    let active = true;
    syncEnabled.current = false;

    async function loadAccount(
      client: NonNullable<typeof supabase>,
      accountUserId: string,
    ) {
      const { data: profileData, error: profileError } = await client
        .from("profiles")
        .select("user_id,nama,jurusan,semester")
        .eq("user_id", accountUserId)
        .maybeSingle();
      if (!active) return;
      if (profileError) {
        setSyncStatus("Belum tersinkron");
        setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      } else if (profileData) {
        const row = profileData as Partial<Profile>;
        setProfile({
          user_id: accountUserId,
          nama: row.nama ?? "",
          jurusan: row.jurusan ?? "",
          semester: row.semester ?? null,
        });
      } else {
        const newProfile: Profile = {
          user_id: accountUserId,
          nama: profileName,
          jurusan: profileMajor,
          semester: profileSemester,
        };
        const { error } = await client.from("profiles").upsert(newProfile);
        if (!active) return;
        if (error) {
          setSyncStatus("Belum tersinkron");
          setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
        } else {
          setProfile(newProfile);
        }
      }

      const { data: cloudRow, error: stateError } = await client
        .from("user_state")
        .select("state,updated_at")
        .eq("user_id", accountUserId)
        .maybeSingle();
      if (!active) return;
      if (stateError) {
        try {
          pendingState.current = readProgressState();
          syncEnabled.current = true;
        } catch {
          pendingState.current = null;
        }
        setSyncStatus("Belum tersinkron");
        setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
        return;
      }

      let localState: ProgressState;
      try {
        localState = readProgressState();
      } catch {
        setSyncStatus("Belum tersinkron");
        setToast("Data lokal tidak dapat dibaca. Data tidak diubah.");
        return;
      }

      if (!cloudRow) {
        if (hasProgress(localState)) {
          syncEnabled.current = false;
          setImportCandidate(localState);
          return;
        }
        syncEnabled.current = true;
        setSyncStatus("Tersimpan");
        return;
      }

      const cloudState = normalizeCloudState(cloudRow.state);
      if (hasProgress(localState)) {
        const merged = mergeProgressState(
          localState,
          cloudState,
          typeof cloudRow.updated_at === "string" ? cloudRow.updated_at : "",
        );
        syncEnabled.current = true;
        try {
          writeProgressState(merged);
          setToast("Progres digabung.");
          setSyncStatus("Menyinkronkan");
        } catch {
          setSyncStatus("Belum tersinkron");
          setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
        }
      } else {
        try {
          writeProgressState(cloudState);
          setSyncStatus("Tersimpan");
        } catch {
          setSyncStatus("Belum tersinkron");
          setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
        }
      }
      syncEnabled.current = true;
    }

    void loadAccount(client, accountUserId).catch(() => {
      if (active) {
        setSyncStatus("Belum tersinkron");
        setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      }
    });

    return () => {
      active = false;
    };
  }, [supabase, userId, profileName, profileMajor, profileSemester]);

  useEffect(() => {
    if (!supabase || !userId) return;

    let timer: number | null = null;
    const flush = async () => {
      timer = null;
      const nextState = pendingState.current;
      if (!nextState || !syncEnabled.current) return;
      setSyncStatus("Menyinkronkan");
      try {
        await uploadProgress(supabase, userId, nextState);
        pendingState.current = null;
        setSyncStatus("Tersimpan");
      } catch {
        setSyncStatus("Belum tersinkron");
        setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      }
    };
    const queue = () => {
      if (!syncEnabled.current) return;
      try {
        pendingState.current = readProgressState();
      } catch {
        setSyncStatus("Belum tersinkron");
        setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
        return;
      }
      setSyncStatus("Belum tersinkron");
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => void flush(), 1500);
    };
    const retry = () => {
      if (pendingState.current && syncEnabled.current) {
        if (timer !== null) window.clearTimeout(timer);
        timer = window.setTimeout(() => void flush(), 0);
      }
    };
    const offline = () => {
      if (!syncEnabled.current) return;
      try {
        pendingState.current = readProgressState();
      } catch {
        pendingState.current = null;
      }
      setSyncStatus("Belum tersinkron");
      setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
    };

    window.addEventListener(PROGRESS_EVENT, queue);
    window.addEventListener("online", retry);
    window.addEventListener("offline", offline);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, queue);
      window.removeEventListener("online", retry);
      window.removeEventListener("offline", offline);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [supabase, userId]);

  const updateProfile = useCallback(
    async (values: Omit<Profile, "user_id">) => {
      if (!supabase || !user) throw new Error("Masuk untuk mengubah profil.");
      const nextProfile = { user_id: user.id, ...values };
      const { error } = await supabase.from("profiles").upsert(nextProfile);
      if (error) throw error;
      setProfile(nextProfile);
    },
    [supabase, user],
  );

  const signOut = useCallback(async () => {
    if (!supabase) throw new Error("Tidak bisa terhubung. Coba lagi saat online.");
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setProfile(null);
    syncEnabled.current = false;
    pendingState.current = null;
    setSyncStatus("Lokal");
    router.push("/");
    router.refresh();
  }, [router, supabase]);

  const acceptImport = useCallback(async () => {
    if (!supabase || !user || !importCandidate) return;
    try {
      await uploadProgress(supabase, user.id, importCandidate);
      syncEnabled.current = true;
      setSyncStatus("Tersimpan");
      setToast("Progres tersimpan di akun.");
      setImportCandidate(null);
    } catch {
      pendingState.current = importCandidate;
      syncEnabled.current = true;
      setSyncStatus("Belum tersinkron");
      setToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      setImportCandidate(null);
    }
  }, [supabase, user, importCandidate]);

  const deferImport = useCallback(() => {
    syncEnabled.current = true;
    setImportCandidate(null);
    setToast("Progres tetap tersimpan di perangkat ini.");
  }, []);

  const value = useMemo(
    () => ({
      supabase,
      user,
      profile,
      syncStatus,
      toast,
      showToast,
      updateProfile,
      signOut,
    }),
    [supabase, user, profile, syncStatus, toast, showToast, updateProfile, signOut],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {toast && (
        <div className="account-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
      {importCandidate && (
        <div className="account-dialog-backdrop">
          <section
            className="account-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-progress-title"
          >
            <h2 id="import-progress-title">Simpan progresmu di akun ini?</h2>
            <p>
              Progres lokal bisa disimpan agar dapat dibuka dari perangkat lain.
              Pilihanmu tidak menghapus data di HP ini.
            </p>
            <div className="account-dialog-actions">
              <button type="button" className="auth-button" onClick={() => void acceptImport()}>
                Ya, simpan
              </button>
              <button type="button" className="auth-secondary-button" onClick={deferImport}>
                Tidak, nanti saja
              </button>
            </div>
          </section>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  return context;
}

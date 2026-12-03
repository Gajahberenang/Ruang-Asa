"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/auth-provider";
import { readProgressState, writeProgressState } from "@/lib/progress-state";
import { mentorSlots } from "@/lib/mentor-slots";
import { isSupabaseNetworkError } from "@/lib/supabase/network-error";

type TakenSlot = { mentor_id: string; slot: string };
type OwnBooking = TakenSlot & { id: string; created_at: string };
type MentorSession = {
  id: string;
  mentor_id: string;
  slot: string;
  user_id: string;
  nama: string;
  created_at: string;
};

function slotKey(mentorId: string, slot: string): string {
  return `${mentorId}\u0000${slot}`;
}

export function MentorBooking() {
  const { supabase, user, showToast } = useAuth();
  const [taken, setTaken] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<TakenSlot | null>(null);
  const [loading, setLoading] = useState(true);
  const attemptedReturn = useRef("");

  const refreshTaken = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from("bookings").select("mentor_id,slot");
    if (error) {
      setLoading(false);
      showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      return;
    }
    setTaken(
      new Set(
        (data ?? []).map((booking: TakenSlot) => slotKey(booking.mentor_id, booking.slot)),
      ),
    );
    setLoading(false);
  }, [showToast, supabase]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (mentorSlots.length) void refreshTaken();
      else setLoading(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshTaken]);

  const book = useCallback(
    async (mentorId: string, slot: string) => {
      if (!user) {
        setSelected({ mentor_id: mentorId, slot });
        return;
      }
      if (!supabase) {
        showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
        return;
      }
      const { error } = await supabase.from("bookings").insert({
        user_id: user.id,
        mentor_id: mentorId,
        slot,
      });
      if (error?.code === "23505") {
        showToast("Slot ini baru saja dipesan orang lain");
        await refreshTaken();
        return;
      }
      if (error) {
        showToast(
          isSupabaseNetworkError(error)
            ? "Tidak bisa terhubung. Datamu aman di HP ini."
            : "Booking belum berhasil. Periksa koneksi lalu coba lagi.",
        );
        return;
      }
      setTaken((current) => new Set(current).add(slotKey(mentorId, slot)));
      showToast("Sesi mentor berhasil dipesan.");
    },
    [refreshTaken, showToast, supabase, user],
  );

  useEffect(() => {
    if (!user || !supabase) return;
    const url = new URL(window.location.href);
    const mentorId = url.searchParams.get("mentor");
    const slot = url.searchParams.get("slot");
    if (!mentorId || !slot) return;
    const returnedSlot = slotKey(mentorId, slot);
    if (attemptedReturn.current === returnedSlot) return;
    attemptedReturn.current = returnedSlot;
    window.history.replaceState(null, "", "/mentor");
    const timer = window.setTimeout(() => void book(mentorId, slot), 0);
    return () => window.clearTimeout(timer);
  }, [book, supabase, user]);

  return (
    <section className="roadmap-dashboard-card mentor-booking" aria-labelledby="mentor-booking-title">
      <p className="eyebrow">Bantuan / Mentor</p>
      <h2 id="mentor-booking-title">Booking mentor</h2>
      {!mentorSlots.length ? (
        <p>Jadwal mentor belum tersedia. Slot akan muncul di sini setelah jadwal dikonfirmasi.</p>
      ) : loading ? (
        <p role="status">Memuat slot mentor...</p>
      ) : (
        <ul>
          {mentorSlots.map((mentorSlot) => {
            const reserved = taken.has(slotKey(mentorSlot.mentorId, mentorSlot.slot));
            return (
              <li key={slotKey(mentorSlot.mentorId, mentorSlot.slot)}>
                <div>
                  <strong>{mentorSlot.mentorName}</strong>
                  <span>{mentorSlot.label}</span>
                </div>
                <button
                  type="button"
                  disabled={reserved}
                  onClick={() => void book(mentorSlot.mentorId, mentorSlot.slot)}
                >
                  {reserved ? "Sudah dipesan" : "Pilih slot"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {!user && mentorSlots.length > 0 && (
        <p className="auth-copy">Masuk diperlukan agar mentor tahu siapa yang memesan.</p>
      )}
      {selected && (
        <div className="account-dialog-backdrop">
          <section className="account-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-login-title">
            <h2 id="booking-login-title">Masuk dulu untuk memesan sesi</h2>
            <p>Masuk agar mentor tahu siapa yang memesan. Pilihan slot akan dibawa setelah masuk.</p>
            <div className="account-dialog-actions">
              <Link
                className="auth-button"
                href={`/masuk?next=${encodeURIComponent(`/mentor?mentor=${encodeURIComponent(selected.mentor_id)}&slot=${encodeURIComponent(selected.slot)}`)}#masuk`}
              >
                Masuk
              </Link>
              <Link
                className="auth-secondary-button"
                href={`/masuk?next=${encodeURIComponent(`/mentor?mentor=${encodeURIComponent(selected.mentor_id)}&slot=${encodeURIComponent(selected.slot)}`)}#daftar`}
              >
                Daftar
              </Link>
              <button type="button" className="auth-text-button" onClick={() => setSelected(null)}>
                Nanti saja
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export function AccountBookings() {
  const { supabase, user, showToast } = useAuth();
  const [bookings, setBookings] = useState<OwnBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user || !supabase) {
      try {
        const saved = readProgressState().bookings;
        setBookings(Array.isArray(saved) ? saved as OwnBooking[] : []);
      } catch {
        setBookings([]);
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("my_bookings")
      .select("id,mentor_id,slot,created_at");
    if (error) {
      try {
        const saved = readProgressState().bookings;
        setBookings(Array.isArray(saved) ? saved as OwnBooking[] : []);
      } catch {
        setBookings([]);
      }
      setLoading(false);
      showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      return;
    }
    setBookings((data ?? []) as OwnBooking[]);
    setLoading(false);
  }, [showToast, supabase, user]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  async function cancel(booking: OwnBooking) {
    if (user && supabase) {
      const { error } = await supabase
        .from("bookings")
        .delete()
        .eq("mentor_id", booking.mentor_id)
        .eq("slot", booking.slot);
      if (error) {
        showToast(
          isSupabaseNetworkError(error)
            ? "Tidak bisa terhubung. Datamu aman di HP ini."
            : "Booking belum bisa dibatalkan. Coba lagi saat terhubung.",
        );
        return;
      }
    } else {
      try {
        const current = readProgressState();
        const remaining = bookings.filter(
          (item) => slotKey(item.mentor_id, item.slot) !== slotKey(booking.mentor_id, booking.slot),
        );
        writeProgressState({ ...current, bookings: remaining });
      } catch {
        showToast("Booking lokal belum bisa diubah.");
        return;
      }
    }
    await refresh();
    showToast("Booking dibatalkan.");
  }

  return (
    <section className="roadmap-dashboard-card" aria-labelledby="my-bookings-title">
      <p className="eyebrow">Mentor / Sesi</p>
      <h2 id="my-bookings-title">Booking saya</h2>
      {loading ? (
        <p role="status">Memuat booking...</p>
      ) : bookings.length ? (
        <ul>
          {bookings.map((booking) => (
            <li key={booking.id || slotKey(booking.mentor_id, booking.slot)}>
              <div>
                <strong>{booking.mentor_id}</strong>
                <span>{booking.slot}</span>
              </div>
              <button type="button" onClick={() => void cancel(booking)}>
                Batalkan booking
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>Belum ada sesi mentor yang dipesan.</p>
      )}
    </section>
  );
}

export function MentorBookingsForMe() {
  const { supabase, user, showToast } = useAuth();
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !supabase || mentorSlots.length === 0) {
      setLoading(false);
      return;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      void supabase
        .from("mentor_bookings")
        .select("id,mentor_id,slot,user_id,nama,created_at")
        .then((response: { data: unknown; error: unknown }) => {
          const data = response.data as MentorSession[] | null;
          const error = response.error;
          if (!active) return;
          if (error) {
            showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
          } else {
            setSessions((data ?? []) as MentorSession[]);
          }
          setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [showToast, supabase, user]);

  if (!user) return null;
  return (
    <section className="roadmap-dashboard-card" aria-labelledby="mentor-sessions-title">
      <p className="eyebrow">Mentor / Pemesanan</p>
      <h2 id="mentor-sessions-title">Sesi yang dipesan denganmu</h2>
      {loading ? (
        <p role="status">Memuat sesi...</p>
      ) : sessions.length ? (
        <ul>
          {sessions.map((session) => (
            <li key={session.id}>
              <div>
                <strong>{session.nama || `Pemesan ${session.user_id}`}</strong>
                <span>{session.slot}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p>Belum ada sesi yang memesan slot mentor milikmu.</p>
      )}
    </section>
  );
}

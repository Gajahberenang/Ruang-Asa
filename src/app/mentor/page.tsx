"use client";

import { MentorBooking } from "./mentor-booking";
import FeaturePageLayout from "@/app/feature-page-layout";
import { useLanguage } from "@/app/language-provider";

export default function MentorPage() {
  const { text } = useLanguage();
  return (
    <FeaturePageLayout
      activePage="mentor"
      eyebrow="Ruang Asa / Mentor"
      eyebrowEn="Ruang Asa / Mentoring"
      title="Belajar bareng mentor"
      titleEn="Learn with a mentor"
    >
      <section className="feature-hero glass-card">
        <p className="eyebrow">{text("Bimbingan yang mendukung langkahmu", "Guidance to support your next step")}</p>
        <h1>{text("Belajar bareng mentor.", "Learn with a mentor.")}</h1>
        <p>
        {text(
          "Booking perlu akun agar mentor tahu siapa yang memesan. Akun tidak diperlukan untuk memakai fitur Ruang Asa lainnya.",
          "Sign in to book a session so your mentor knows who made the request. An account is not needed for other Ruang Asa features.",
        )}
        </p>
      </section>
      <MentorBooking />
      <footer className="feature-footer">
        <p>{text("Jadwal hanya akan ditampilkan setelah mentor mengonfirmasi slotnya.", "Schedules appear here after mentors confirm their availability.")}</p>
      </footer>
    </FeaturePageLayout>
  );
}

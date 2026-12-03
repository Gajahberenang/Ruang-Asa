"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { scholarships, type Scholarship } from "@/lib/scholarships";

type ChatMessage = {
  role: "assistant" | "user";
  text: string;
  matches?: Scholarship[];
};

const suggestedQuestions = [
  "Kapan pendaftaran beasiswa dibuka?",
  "Dokumen apa yang biasanya diperlukan?",
  "Cari beasiswa S2",
];

const ignoredWords = new Set([
  "apa",
  "apakah",
  "bagaimana",
  "beasiswa",
  "berkas",
  "bisa",
  "biaya",
  "cakupan",
  "daftar",
  "buat",
  "dibuka",
  "dan",
  "deadline",
  "dari",
  "di",
  "dokumen",
  "dong",
  "gratis",
  "ini",
  "ke",
  "kapan",
  "kasih",
  "jadwal",
  "manfaat",
  "mendaftar",
  "mencari",
  "mohon",
  "pada",
  "pendaftaran",
  "periode",
  "persyaratan",
  "registrasi",
  "saya",
  "syarat",
  "tentang",
  "tolong",
  "tutup",
  "untuk",
  "uang",
  "yang",
]);

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID");

function findScholarships(question: string) {
  const terms = normalize(question)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(
      (term) =>
        (term.length > 2 || /^s[123]$/.test(term)) &&
        !ignoredWords.has(term),
    );

  if (!terms.length) return [];

  return scholarships
    .map((scholarship) => {
      const searchable = normalize(
        [
          scholarship.title,
          scholarship.provider,
          scholarship.description,
          scholarship.level,
          ...scholarship.fields,
          ...scholarship.keywords,
        ].join(" "),
      );
      const score = terms.reduce(
        (total, term) => total + Number(searchable.includes(term)),
        0,
      );

      return { scholarship, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ scholarship }) => scholarship);
}

function createReply(question: string) {
  const normalized = normalize(question);
  const matches = findScholarships(question);

  if (/\b(api|ai|chatbot|kecerdasan buatan)\b/.test(normalized)) {
    return {
      text: "Tidak harus memakai API AI. Chatbot ini menjawab dengan aturan sederhana dan data katalog Ruang Asa di browser, jadi tidak mengirim pesan ke layanan AI. API AI baru diperlukan jika nanti ingin jawaban generatif yang lebih bebas; itu perlu pengaturan server, privasi, dan kemungkinan biaya.",
      matches: [],
    };
  }

  if (/\b(kapan|jadwal|dibuka|deadline|tutup|periode)\b/.test(normalized)) {
    return {
      text: "Jadwal pendaftaran berbeda untuk setiap program dan tidak diperbarui secara real-time di Ruang Asa. Periksa periode terbaru melalui sumber resmi penyelenggara.",
      matches,
    };
  }

  if (/\b(syarat|persyaratan|dokumen|berkas)\b/.test(normalized)) {
    return {
      text: "Persyaratan dan dokumen berbeda di tiap beasiswa dan periode. Saya tidak akan menebak daftar berkasnya; buka ringkasan program lalu cek ketentuan terbaru di situs resmi.",
      matches,
    };
  }

  if (/\b(biaya|bayar|pungutan|gratis|uang)\b/.test(normalized)) {
    return {
      text: "Ruang Asa tidak memungut biaya dan tidak menjamin kelulusan. Biaya atau cakupan setiap program bisa berbeda, jadi pastikan di situs resmi dan jangan transfer kepada pihak yang menjanjikan kelulusan.",
      matches,
    };
  }

  if (/\b(daftar|mendaftar|pendaftaran|registrasi|cara)\b/.test(normalized)) {
    return {
      text: "Pendaftaran dilakukan melalui kanal penyelenggara, bukan lewat Ruang Asa. Pilih program di bawah, baca overview-nya, lalu buka sumber resmi untuk mengikuti proses terbaru.",
      matches,
    };
  }

  if (matches.length) {
    return {
      text: "Ini beberapa program di katalog yang mungkin sesuai. Buka overview untuk ringkasan, lalu cek sumber resmi untuk informasi terbaru.",
      matches,
    };
  }

  return {
    text: "Saya bisa membantu mencari program berdasarkan nama, penyelenggara, jenjang (S1/S2/S3), bidang, atau negara tujuan. Coba tanyakan juga tentang jadwal, persyaratan, atau cara mendaftar.",
    matches: [],
  };
}

export default function ScholarshipChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Halo! Saya bisa membantu mencari informasi beasiswa di Ruang Asa. Apa yang ingin kamu ketahui?",
    },
  ]);
  const logRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  function sendQuestion(text: string) {
    const trimmedQuestion = text.trim();
    if (!trimmedQuestion) return;

    const reply = createReply(trimmedQuestion);
    setMessages((current) => [
      ...current,
      { role: "user", text: trimmedQuestion },
      { role: "assistant", ...reply },
    ]);
    setQuestion("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendQuestion(question);
  }

  return (
    <div className="scholarship-chat">
      {isOpen && (
        <section
          className="chat-panel"
          id="scholarship-chat-panel"
          role="dialog"
          aria-labelledby="chat-title"
        >
          <header className="chat-header">
            <div>
              <h2 id="chat-title">Tanya beasiswa</h2>
              <p>Asisten informasi Ruang Asa</p>
            </div>
            <button
              className="chat-close"
              type="button"
              aria-label="Tutup chatbot"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </header>

          <ol className="chat-log" ref={logRef} aria-live="polite">
            {messages.map((message, index) => (
              <li
                className={`chat-message ${message.role}`}
                key={`${message.role}-${index}`}
              >
                <p>{message.text}</p>
                {message.matches && message.matches.length > 0 && (
                  <ul className="chat-results">
                    {message.matches.map((scholarship) => (
                      <li key={scholarship.id}>
                        <Link href={`/beasiswa/${scholarship.id}`}>
                          {scholarship.title} · {scholarship.level}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>

          {messages.length === 1 && (
            <div className="chat-suggestions" aria-label="Contoh pertanyaan">
              {suggestedQuestions.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  onClick={() => sendQuestion(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <form className="chat-form" onSubmit={handleSubmit}>
            <label className="chat-sr-only" htmlFor="scholarship-chat-input">
              Tulis pertanyaan tentang beasiswa
            </label>
            <input
              id="scholarship-chat-input"
              value={question}
              maxLength={400}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Tulis pertanyaan..."
            />
            <button type="submit" disabled={!question.trim()}>
              Kirim
            </button>
          </form>
          <p className="chat-disclaimer">
            Jawaban berdasarkan katalog lokal, bukan informasi real-time.
          </p>
        </section>
      )}

      <button
        className="chat-trigger"
        type="button"
        aria-label={isOpen ? "Tutup chatbot" : "Buka chatbot beasiswa"}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls="scholarship-chat-panel"
        title="Tanya beasiswa"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <span aria-hidden="true">×</span>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2v-5.3a7.5 7.5 0 1 1 17-4.2Z" />
            <path d="M8 11h.01M12 11h.01M16 11h.01" />
          </svg>
        )}
      </button>
    </div>
  );
}

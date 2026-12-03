export type MentorSlot = {
  mentorId: string;
  mentorName: string;
  slot: string;
  label: string;
};

// Tambahkan slot yang sudah dikonfirmasi mentor. Tidak ada jadwal contoh.
export const mentorSlots: MentorSlot[] = [];

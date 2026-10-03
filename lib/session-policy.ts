export type Role = "mahasiswa" | "dosen" | "tamu" | "admin";

export const DEFAULT_SESSION_DURATION_HOURS = 168; // 7 hari
export const DEFAULT_GUEST_MAX_SESSIONS = 3;

/** Waktu kedaluwarsa session baru = mulai + durasi (jam) dari settings admin. */
export function computeExpiresAt(now: Date, durationHours: number): Date {
  return new Date(now.getTime() + durationHours * 60 * 60 * 1000);
}

/**
 * Batas session paralel hanya berlaku untuk role tamu.
 * Role lain selalu boleh berapa pun jumlah session aktifnya.
 */
export function canStartSession(input: {
  role: Role;
  activeCount: number;
  maxSessions: number;
}): { allowed: boolean; reason?: string } {
  if (input.role !== "tamu") return { allowed: true };
  if (input.activeCount < input.maxSessions) return { allowed: true };
  return {
    allowed: false,
    reason: `Batas session tamu tercapai (maksimal ${input.maxSessions} session aktif). Putuskan salah satu perangkat terlebih dahulu.`,
  };
}

import { prisma } from "@/lib/prisma";
import {
  DEFAULT_GUEST_MAX_SESSIONS,
  DEFAULT_SESSION_DURATION_HOURS,
} from "@/lib/session-policy";

export type PortalSettings = {
  sessionDurationHours: number;
  guestMaxSessions: number;
};

/** Baca settings portal (singleton id=1); fallback ke default bila belum ada baris. */
export async function getPortalSettings(): Promise<PortalSettings> {
  const row = await prisma.setting.findUnique({ where: { id: 1 } });
  return {
    sessionDurationHours: row?.sessionDurationHours ?? DEFAULT_SESSION_DURATION_HOURS,
    guestMaxSessions: row?.guestMaxSessions ?? DEFAULT_GUEST_MAX_SESSIONS,
  };
}

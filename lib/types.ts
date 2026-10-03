import type { Role } from "@/lib/session-policy";

export type SessionRow = {
  id: string;
  sessionToken: string;
  userId: string;
  name: string;
  username: string;
  role: Role;
  ip: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  active: boolean;
  current: boolean;
};

export type UserRow = {
  id: string;
  name: string;
  username: string;
  role: Role;
  createdAt: string;
  activeSessions: number;
};

export type PortalSettings = {
  sessionDurationHours: number;
  guestMaxSessions: number;
};

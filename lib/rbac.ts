import type { Role } from "@/lib/session-policy";

export const ROLE_LABELS: Record<Role, string> = {
  mahasiswa: "Mahasiswa",
  dosen: "Dosen",
  tamu: "Tamu",
  admin: "Admin",
};

export const ROLES: Role[] = ["mahasiswa", "dosen", "tamu", "admin"];

/** Type guard: nilai aman dipakai sebagai Role (dan AppRole — literal sama). */
export function isRole(v: unknown): v is Role {
  return typeof v === "string" && (ROLES as string[]).includes(v);
}

export function isAdmin(role: string): boolean {
  return role === "admin";
}

/** Route di bawah /dashboard yang hanya boleh diakses admin. */
export const ADMIN_ONLY_PREFIXES = ["/dashboard/users", "/dashboard/settings"];

export function isAdminOnlyPath(pathname: string): boolean {
  return ADMIN_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

import {
  LayoutDashboard,
  ListChecks,
  Settings,
  Users,
  Wifi,
  type LucideIcon,
} from "lucide-react";

import type { Role } from "@/lib/session-policy";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  nonAdminOnly?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/connect", label: "Koneksi Saya", icon: Wifi, nonAdminOnly: true },
  { href: "/dashboard", label: "Beranda", icon: LayoutDashboard, adminOnly: true },
  { href: "/dashboard/sessions", label: "Session", icon: ListChecks, adminOnly: true },
  { href: "/dashboard/users", label: "Pengguna", icon: Users, adminOnly: true },
  { href: "/dashboard/settings", label: "Pengaturan", icon: Settings, adminOnly: true },
];

export function navForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) =>
    role === "admin" ? !item.nonAdminOnly : !item.adminOnly
  );
}

export const ROLE_ACCENT: Record<Role, string> = {
  mahasiswa: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  dosen: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  tamu: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  admin: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
};

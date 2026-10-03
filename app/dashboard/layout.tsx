import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/dashboard/shell";
import { getSessionOrNull } from "@/lib/session";
import type { Role } from "@/lib/session-policy";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionOrNull();
  if (!session) redirect("/login?next=/dashboard");
  if (session.user.role !== "admin") redirect("/connect");

  return (
    <DashboardShell
      user={{
        id: session.user.id,
        name: session.user.name,
        username: (session.user as { username?: string }).username ?? "-",
        role: (session.user.role ?? "tamu") as Role,
      }}
    >
      {children}
    </DashboardShell>
  );
}

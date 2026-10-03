import { redirect } from "next/navigation";

import { ConnectTopbar } from "@/components/connect/topbar";
import { getSessionOrNull } from "@/lib/session";

export default async function ConnectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionOrNull();
  if (!session) redirect("/login");
  if (session.user.role === "admin") redirect("/dashboard");

  return (
    <div className="min-h-screen bg-background">
      <ConnectTopbar
        name={session.user.name}
        username={(session.user as { username?: string }).username ?? "-"}
      />
      <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

import { redirect } from "next/navigation";

import { getSessionOrNull } from "@/lib/session";

/**
 * Gate session untuk seluruh route group (authenticated).
 * `next` param diisi middleware (edge, cek cookie); layout ini menangkap
 * cookie ada tapi session di DB sudah tidak valid. Role check tetap di
 * layout masing-masing (butuh tahu arah tujuan: /dashboard vs /connect).
 */
export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionOrNull();
  if (!session) redirect("/login");
  return <>{children}</>;
}

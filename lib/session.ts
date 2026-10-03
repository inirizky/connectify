import { headers } from "next/headers";

import { auth } from "@/lib/auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function getSessionOrNull() {
  try {
    return await getSession();
  } catch {
    return null;
  }
}

/** Guard untuk API route: mengembalikan 401/403 atau session yang valid. */
export async function requireApi(
  opts: { admin?: boolean } = {}
): Promise<
  | { ok: true; session: NonNullable<Awaited<ReturnType<typeof getSession>>> }
  | { ok: false; status: 401 | 403; error: string }
> {
  const session = await getSessionOrNull();
  if (!session) return { ok: false, status: 401, error: "Belum masuk" };
  if (opts.admin && session.user.role !== "admin") {
    return { ok: false, status: 403, error: "Hanya admin" };
  }
  return { ok: true, session };
}

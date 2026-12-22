import { NextResponse, type NextRequest } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireApi } from "@/lib/session";
import type { Role } from "@/lib/session-policy";

export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireApi();
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const isAdmin = guard.session.user.role === "admin";
  const rows = await prisma.session.findMany({
    where: isAdmin ? {} : { userId: guard.session.user.id },
    include: {
      user: { select: { id: true, name: true, username: true, role: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const now = Date.now();
  return NextResponse.json({
    sessions: rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      name: r.user.name,
      username: r.user.username ?? "-",
      role: r.user.role as Role,
      ip: r.ipAddress ?? "-",
      userAgent: r.userAgent ?? "-",
      createdAt: r.createdAt.toISOString(),
      expiresAt: r.expiresAt.toISOString(),
      active: r.expiresAt.getTime() > now,
      current: r.token === guard.session.session.token,
    })),
  });
}

/**
 * Force-logout session via Better Auth admin API (revokeUserSession).
 * Non-admin hanya boleh menarik session miliknya sendiri.
 */
export async function POST(req: NextRequest) {
  const guard = await requireApi();
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : null;
  if (!sessionId) {
    return NextResponse.json({ error: "sessionId wajib" }, { status: 400 });
  }

  // Token session tidak pernah dikirim ke client; cari di server dari id.
  const target = await prisma.session.findUnique({
    where: { id: sessionId },
    select: { userId: true, token: true },
  });
  if (!target) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });

  const isAdmin = guard.session.user.role === "admin";
  const isOwn = target.userId === guard.session.user.id;
  if (!isAdmin && !isOwn) {
    return NextResponse.json(
      { error: "Hanya admin yang boleh menarik session orang lain" },
      { status: 403 }
    );
  }

  try {
    if (isAdmin) {
      // Force-logout orang lain: admin API Better Auth.
      await auth.api.revokeUserSession({
        body: { sessionToken: target.token },
        headers: await headers(),
      });
    } else {
      // Tarik session sendiri — endpoint admin butuh role admin,
      // jadi hapus baris session milik sendiri langsung (ownership sudah dicek).
      await prisma.session.delete({ where: { id: sessionId } });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Gagal mengakhiri session";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

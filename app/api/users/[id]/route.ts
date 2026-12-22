import { NextResponse, type NextRequest } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isRole } from "@/lib/rbac";
import { requireApi } from "@/lib/session";
import type { Role } from "@/lib/session-policy";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** Ubah role user via Better Auth admin API (setRole). */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const guard = await requireApi({ admin: true });
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const role = body?.role;
  const banned = body?.banned;
  const banAction = typeof banned === "boolean";
  if (!banAction && !isRole(role)) {
    return NextResponse.json({ error: "Role tidak valid" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });

  try {
    if (banAction) {
      if (banned) {
        await auth.api.banUser({
          body: { userId: id, banReason: "Dibanned oleh admin" },
          headers: await headers(),
        });
      } else {
        await auth.api.unbanUser({
          body: { userId: id },
          headers: await headers(),
        });
      }
    } else {
      await auth.api.setRole({
        body: { userId: id, role },
        headers: await headers(),
      });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Gagal mengubah user";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const updated = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, username: true, role: true, banned: true, createdAt: true },
  });

  return NextResponse.json({
    user: {
      id: updated!.id,
      name: updated!.name,
      username: updated!.username ?? "-",
      role: updated!.role as Role,
      banned: updated!.banned ?? false,
      createdAt: updated!.createdAt.toISOString(),
    },
  });
}

/**
 * Reset password via Better Auth admin API (setUserPassword)
 * + tarik semua session aktif user (revokeUserSessions).
 */
export async function POST(req: NextRequest, { params }: Ctx) {
  const guard = await requireApi({ admin: true });
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";
  if (password.length < 8) {
    return NextResponse.json({ error: "Password minimal 8 karakter" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });

  try {
    await auth.api.setUserPassword({
      body: { newPassword: password, userId: id },
      headers: await headers(),
    });
    await auth.api.revokeUserSessions({
      body: { userId: id },
      headers: await headers(),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Gagal reset password";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

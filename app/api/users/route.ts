import { NextResponse, type NextRequest } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isRole } from "@/lib/rbac";
import { requireApi } from "@/lib/session";
import type { Role } from "@/lib/session-policy";

export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireApi({ admin: true });
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      banned: true,
      createdAt: true,
      _count: { select: { sessions: { where: { expiresAt: { gt: new Date() } } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      username: u.username ?? "-",
      role: u.role as Role,
      banned: u.banned ?? false,
      createdAt: u.createdAt.toISOString(),
      activeSessions: u._count.sessions,
    })),
  });
}

/** Buat user baru via Better Auth admin API (createUser). */
export async function POST(req: NextRequest) {
  const guard = await requireApi({ admin: true });
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const role = isRole(body?.role) ? body.role : null;

  if (!name || !username || !password || !role) {
    return NextResponse.json(
      { error: "name, username, password, role wajib diisi" },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password minimal 8 karakter" }, { status: 400 });
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email: `${username}@connectify.local` }] },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json({ error: "Username sudah dipakai" }, { status: 409 });
  }

  try {
    // Email disintesis — identitas login tetap username (NIM/NIP/kode).
    await auth.api.createUser({
      body: {
        name,
        email: `${username}@connectify.local`,
        password,
        role,
        data: { username },
      },
      headers: await headers(),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Gagal membuat user";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const created = await prisma.user.findFirst({
    where: { username },
    select: { id: true, name: true, username: true, role: true, banned: true, createdAt: true },
  });
  if (!created) return NextResponse.json({ error: "Gagal membuat user" }, { status: 500 });

  return NextResponse.json(
    {
      user: {
        id: created.id,
        name: created.name,
        username: created.username ?? "-",
        role: created.role as Role,
        banned: created.banned ?? false,
        createdAt: created.createdAt.toISOString(),
        activeSessions: 0,
      },
    },
    { status: 201 }
  );
}

import { NextResponse, type NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { getPortalSettings } from "@/lib/settings";
import { requireApi } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireApi();
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  return NextResponse.json({ settings: await getPortalSettings() });
}

export async function PATCH(req: NextRequest) {
  const guard = await requireApi({ admin: true });
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const data: { sessionDurationHours?: number; guestMaxSessions?: number } = {};

  if (body?.sessionDurationHours !== undefined) {
    const v = Number(body.sessionDurationHours);
    if (!Number.isInteger(v) || v < 1 || v > 8760) {
      return NextResponse.json(
        { error: "Durasi session harus 1–8760 jam" },
        { status: 400 }
      );
    }
    data.sessionDurationHours = v;
  }
  if (body?.guestMaxSessions !== undefined) {
    const v = Number(body.guestMaxSessions);
    if (!Number.isInteger(v) || v < 1 || v > 50) {
      return NextResponse.json(
        { error: "Batas session tamu harus 1–50" },
        { status: 400 }
      );
    }
    data.guestMaxSessions = v;
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Tidak ada field untuk diubah" }, { status: 400 });
  }

  await prisma.setting.upsert({
    where: { id: 1 },
    update: data,
    create: { id: 1, ...data },
  });

  return NextResponse.json({ settings: await getPortalSettings() });
}

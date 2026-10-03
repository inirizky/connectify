import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowLeft, Wifi } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getSessionOrNull } from "@/lib/session";

export const metadata = {
  title: "Masuk",
};

export default async function LoginPage() {
  const session = await getSessionOrNull();
  if (session) redirect(session.user.role === "admin" ? "/dashboard" : "/connect");

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-2">
      <div className="relative hidden overflow-hidden p-10 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 50% at 20% 100%, oklch(0.75 0.12 175 / 0.2), transparent 60%), linear-gradient(color-mix(in oklab, var(--foreground) 7%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--foreground) 7%, transparent) 1px, transparent 1px)",
            backgroundSize: "auto, 40px 40px, 40px 40px",
          }}
        />
        <Link href="/" className="relative flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-brand-foreground">
            <Wifi className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold">Connectify</span>
        </Link>
        <div className="relative space-y-4">
          <p className="font-display text-4xl font-extrabold leading-tight">
            Satu login untuk
            <span className="block text-brand">seluruh sesi kampus.</span>
          </p>
          <p className="max-w-md text-muted-foreground">
            Setiap session tercatat: aktif, perangkat, dan waktu keluar,
            terpantau realtime oleh admin.
          </p>
          <p className="font-mono text-[11px] text-muted-foreground/60">
            SSID: CampusNet · WPA3 · monitoring v0.1
          </p>
        </div>
      </div>

      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <Link
              href="/"
              className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-brand"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali
            </Link>
            <CardTitle className="font-display text-2xl font-extrabold">
              Masuk ke Portal
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Gunakan identitas kampus kamu.
            </p>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<Skeleton className="h-64 w-full bg-muted" />}>
              <LoginForm />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

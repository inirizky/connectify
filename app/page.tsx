import Link from "next/link";
import { ArrowRight, Wifi } from "lucide-react";

import { Hero } from "@/components/home/hero";
import { Button } from "@/components/ui/button";
import { getSessionOrNull } from "@/lib/session";

export default async function LandingPage() {
  const session = await getSessionOrNull();
  const home = session
    ? session.user.role === "admin"
      ? "/dashboard"
      : "/connect"
    : null;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 50% at 50% -10%, oklch(0.75 0.12 175 / 0.25), transparent 60%), linear-gradient(color-mix(in oklab, var(--foreground) 7%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--foreground) 7%, transparent) 1px, transparent 1px)",
          backgroundSize: "auto, 48px 48px, 48px 48px",
        }}
      />

      {/* Nav pill floating: shadow = elevasi karena mengambang di atas konten. */}
      <header className="sticky top-4 z-50 mx-auto mt-4 flex w-[calc(100%-2rem)] max-w-3xl items-center justify-between gap-4 rounded-full border bg-background/80 px-3 py-2 shadow-sm backdrop-blur">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground">
            <Wifi className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-extrabold tracking-tight">
            Connectify
          </span>
        </Link>

        {home ? (
          <Button asChild size="sm" variant="outline" className="rounded-full">
            <Link href={home}>
              Ke {home === "/dashboard" ? "Dashboard" : "Koneksi Saya"}{" "}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        ) : (
          <Button asChild size="sm" className="rounded-full bg-brand text-brand-foreground hover:bg-brand/90">
            <Link href="/login">
              Masuk <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        )}
      </header>

      <main className="relative mx-auto max-w-6xl px-6">
        <Hero />
      </main>
    </div>
  );
}

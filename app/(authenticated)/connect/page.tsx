"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw, WifiOff } from "lucide-react";

import { useRevokeSession, useSessions } from "@/hooks/use-sessions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { SessionRow } from "@/lib/types";

const fmt = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Sisa durasi bergaya sisa paket WiFi: 5 hari 3 jam 12 menit. */
function sisaDurasi(expiresAt: string, now: number): string {
  const diff = new Date(expiresAt).getTime() - now;
  if (diff <= 0) return "Berakhir";
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor(diff / 3_600_000) % 24;
  const m = Math.floor(diff / 60_000) % 60;
  const s = Math.floor(diff / 1_000) % 60;
  const parts: string[] = [];
  if (d > 0) parts.push(`${d} hari`);
  parts.push(`${h} jam`, `${m} menit`);
  if (d === 0 && h === 0) parts.push(`${s} detik`);
  return parts.join(" ");
}

function useNow(intervalMs = 1_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function shortUa(ua: string) {
  if (!ua || ua === "-") return "Perangkat tidak diketahui";
  return ua.length > 60 ? `${ua.slice(0, 60)}…` : ua;
}

function DeviceRow({
  row,
  now,
  disabled,
  onRevoke,
}: {
  row: SessionRow;
  now: number;
  disabled: boolean;
  onRevoke: (token: string) => void;
}) {
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3.5">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{shortUa(row.userAgent)}</p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          IP {row.ip} · masuk {fmt.format(new Date(row.createdAt))}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {sisaDurasi(row.expiresAt, now)}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => onRevoke(row.sessionToken)}
        >
          {disabled && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
          Putuskan
        </Button>
      </div>
    </li>
  );
}

export default function ConnectPage() {
  const sessions = useSessions();
  const revoke = useRevokeSession();
  const now = useNow();

  const active = (sessions.data ?? []).filter((r) => r.active);
  const current = active.find((r) => r.current);
  const others = active.filter((r) => !r.current);

  function handleRevoke(token: string) {
    if (window.confirm("Putuskan perangkat ini?")) {
      revoke.mutate(token);
    }
  }

  if (sessions.isError) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="font-medium">Gagal memuat session</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Periksa koneksi lalu coba lagi.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => sessions.refetch()}
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          Coba lagi
        </Button>
      </div>
    );
  }

  if (sessions.isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Skeleton className="mx-auto h-40 w-full max-w-md" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      {/* Fokus tunggal: status koneksi + sisa durasi perangkat ini. */}
      <section className="relative overflow-hidden rounded-xl border bg-card text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.75 0.12 175 / 0.18), transparent 65%), linear-gradient(color-mix(in oklab, var(--foreground) 5%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--foreground) 5%, transparent) 1px, transparent 1px)",
            backgroundSize: "auto, 40px 40px, 40px 40px",
          }}
        />
        <div className="relative px-6 py-10 sm:px-8">
          {current ? (
            <>
              <p className="flex items-center justify-center gap-2 text-sm font-medium">
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full bg-emerald-500"
                />
                Terhubung
              </p>
              <p className="mt-3 font-display text-4xl font-extrabold tracking-tight text-brand tabular-nums sm:text-5xl">
                {sisaDurasi(current.expiresAt, now)}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                sampai session berakhir
              </p>

              <p className="mt-6 font-mono text-xs text-muted-foreground">
                {shortUa(current.userAgent)} · IP {current.ip} · masuk{" "}
                {fmt.format(new Date(current.createdAt))}
              </p>
            </>
          ) : (
            <>
              <WifiOff className="mx-auto h-8 w-8 text-muted-foreground/60" />
              <p className="mt-3 font-display text-2xl font-extrabold tracking-tight">
                Tidak ada koneksi aktif
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Session kamu sudah berakhir. Masuk kembali untuk terhubung.
              </p>
            </>
          )}
        </div>
      </section>

      {others.length > 0 ? (
        <section>
          <h2 className="mb-2 text-center text-sm font-medium text-muted-foreground">
            Perangkat lain
          </h2>
          <ul className="divide-y rounded-lg border bg-card">
            {others.map((row) => (
              <DeviceRow
                key={row.id}
                row={row}
                now={now}
                disabled={revoke.isPending}
                onRevoke={handleRevoke}
              />
            ))}
          </ul>
        </section>
      ) : current ? (
        <p className="text-center text-sm text-muted-foreground">
          Hanya perangkat ini yang sedang terhubung.
        </p>
      ) : null}

      <p className="text-center font-mono text-[11px] text-muted-foreground">
        Session dihitung sejak kamu masuk. Durasi diatur admin kampus.
      </p>
    </div>
  );
}

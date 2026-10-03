"use client";

import Link from "next/link";

import { useSessions } from "@/hooks/use-sessions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { SessionRow } from "@/lib/types";
import { ArrowRight } from "lucide-react";

function todayCount(rows: SessionRow[]) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return rows.filter((r) => new Date(r.createdAt) >= start).length;
}

function StatCard({
  label,
  value,
  hint,
  loading,
}: {
  label: string;
  value: number;
  hint: string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="font-mono text-xs uppercase tracking-wider">
          {label}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <p className="font-display text-3xl font-extrabold">{value}</p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

export default function DashboardHomePage() {
  const sessions = useSessions();

  const rows = sessions.data ?? [];
  const active = rows.filter((r) => r.active);
  const mine = active.filter((r) => r.current);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Selamat datang
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan aktivitas session portal WiFi kampus.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/sessions">
            Lihat semua session <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Sesi aktif"
          value={active.length}
          hint="session login yang belum kedaluwarsa"
          loading={sessions.isLoading}
        />
        <StatCard
          label="Login hari ini"
          value={todayCount(rows)}
          hint="sejak pukul 00.00"
          loading={sessions.isLoading}
        />
        <StatCard
          label="Sesi saya"
          value={mine.length}
          hint="perangkat tempat kamu masuk"
          loading={sessions.isLoading}
        />
      </div>
    </div>
  );
}

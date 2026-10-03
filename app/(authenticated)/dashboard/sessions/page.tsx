"use client";

import { useSessions } from "@/hooks/use-sessions";
import { SessionsTable } from "@/components/dashboard/sessions-table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";

export default function SessionsPage() {
  const sessions = useSessions();
  const { data: session } = authClient.useSession();
  const role = (session?.user.role as string | undefined) ?? "";
  const isAdmin = role === "admin";

  const rows = sessions.data ?? [];
  const activeCount = rows.filter((r) => r.active).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          {isAdmin ? "Monitoring Session" : "Session Saya"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isAdmin
            ? "Semua session login pengguna, aktif maupun berakhir."
            : "Riwayat session login kamu di portal ini."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="font-mono text-xs uppercase tracking-wider">
              Aktif sekarang
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sessions.isLoading ? (
              <Skeleton className="h-8 w-14" />
            ) : (
              <p className="font-display text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {activeCount}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="font-mono text-xs uppercase tracking-wider">
              Total tercatat
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sessions.isLoading ? (
              <Skeleton className="h-8 w-14" />
            ) : (
              <p className="font-display text-3xl font-extrabold">{rows.length}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {sessions.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <SessionsTable rows={rows} />
      )}
    </div>
  );
}

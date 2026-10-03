"use client";

import { useEffect, useState } from "react";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { authClient } from "@/lib/auth-client";

export default function SettingsPage() {
  const { data: session } = authClient.useSession();
  const role = (session?.user.role as string | undefined) ?? "";
  const settings = useSettings();
  const update = useUpdateSettings();

  const [hours, setHours] = useState("");
  const [guestMax, setGuestMax] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (settings.data && !dirty) {
      setHours(String(settings.data.sessionDurationHours));
      setGuestMax(String(settings.data.guestMaxSessions));
    }
  }, [settings.data, dirty]);

  if (session && role !== "admin") {
    redirect("/dashboard");
  }

  function save() {
    update.mutate(
      {
        sessionDurationHours: Number(hours),
        guestMaxSessions: Number(guestMax),
      },
      { onSuccess: () => setDirty(false) }
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Pengaturan Portal
        </h1>
        <p className="text-sm text-muted-foreground">
          Berlaku untuk session baru setelah disimpan, tanpa restart server.
        </p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Session & batas tamu</CardTitle>
          <CardDescription>
            Durasi login dan jumlah session paralel yang boleh dimiliki satu akun tamu.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {settings.isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="durasi">Durasi session (jam)</Label>
                <Input
                  id="durasi"
                  type="number"
                  min={1}
                  max={8760}
                  value={hours}
                  onChange={(e) => {
                    setHours(e.target.value);
                    setDirty(true);
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Contoh: 168 = 7 hari · 24 = 1 hari. Rentang 1–8760 jam.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="limit">Batas session tamu (paralel)</Label>
                <Input
                  id="limit"
                  type="number"
                  min={1}
                  max={50}
                  value={guestMax}
                  onChange={(e) => {
                    setGuestMax(e.target.value);
                    setDirty(true);
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Tamu ke-{Number(guestMax) + 1 || "?"} dan seterusnya ditolak saat login.
                  Rentang 1–50.
                </p>
              </div>
              <Button onClick={save} disabled={update.isPending || !dirty}>
                {update.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan pengaturan
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

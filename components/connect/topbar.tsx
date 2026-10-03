"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { LogOut, Moon, Sun, Wifi } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

type Props = {
  name: string;
  username: string;
};

export function ConnectTopbar({ name, username }: Props) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  async function signOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground">
            <Wifi className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <p className="font-display text-sm font-extrabold tracking-tight">
              Connectify
            </p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              portal wifi kampus
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <div className="mr-2 hidden text-right leading-tight sm:block">
            <p className="text-sm font-medium">{name}</p>
            <p className="font-mono text-[10px] text-muted-foreground">
              {username}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Ganti tema"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          <Button variant="ghost" size="icon" aria-label="Keluar" onClick={signOut}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}

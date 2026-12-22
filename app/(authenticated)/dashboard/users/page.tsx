"use client";

import { redirect } from "next/navigation";

import { UsersTable } from "@/components/dashboard/users-table";
import { Skeleton } from "@/components/ui/skeleton";
import { useUsers } from "@/hooks/use-users";
import { authClient } from "@/lib/auth-client";

export default function UsersPage() {
  const { data: session } = authClient.useSession();
  const role = (session?.user.role as string | undefined) ?? "";
  const users = useUsers(role === "admin");

  if (session && role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          Manajemen Pengguna
        </h1>
        <p className="text-sm text-muted-foreground">
          Buat akun, ubah role, blokir, dan reset password: login memakai NIM/NIP/kode.
        </p>
      </div>

      {users.isLoading || !users.data ? (
        <div className="space-y-2">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <UsersTable users={users.data} currentUserId={session?.user.id} />
      )}
    </div>
  );
}

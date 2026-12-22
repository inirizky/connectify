"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Wifi } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const formSchema = z.object({
  username: z.string().min(1, "NIM/NIP/kode tamu wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

type FormValues = z.infer<typeof formSchema>;

function mapSignInError(message?: string) {
  if (!message) return "Login gagal, coba lagi";
  const m = message.toLowerCase();
  if (m.includes("invalid") || m.includes("credential")) {
    return "NIM/NIP/kode atau password salah";
  }
  if (m.includes("rate") || m.includes("too many")) {
    return "Terlalu banyak percobaan, coba lagi nanti";
  }
  if (m.includes("batas")) return message;
  if (m.includes("banned")) return "Akun kamu diblokir. Hubungi admin kampus.";
  return message;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { username: "", password: "" },
  });

  async function onSubmit(values: FormValues) {
    setPending(true);
    try {
      const { data, error } = await authClient.signIn.username({
        username: values.username.trim(),
        password: values.password,
      });
      if (error) {
        toast.error(mapSignInError(error.message));
        return;
      }
      toast.success("Berhasil masuk");
      const home = data?.user?.role === "admin" ? "/dashboard" : "/connect";
      const next = searchParams.get("next") || home;
      router.push(next.startsWith("/") && !next.startsWith("//") ? next : home);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1.5">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-brand">
            <Wifi className="mr-1.5 inline h-3.5 w-3.5" />
            secure login
          </span>
        </div>
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>NIM / NIP / Kode Tamu</FormLabel>
              <FormControl>
                <Input
                  placeholder="mis. 2210512001"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          Masuk ke Portal
        </Button>
        <p className="text-center font-mono text-[11px] text-muted-foreground">
          Belum punya akun? Hubungi admin kampus.
        </p>
      </form>
    </Form>
  );
}

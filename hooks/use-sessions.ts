"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { SessionRow } from "@/lib/types";

export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: async () => {
      const res = await api.get<{ sessions: SessionRow[] }>("/sessions");
      return res.data.sessions;
    },
    refetchInterval: 5_000,
  });
}

export function useRevokeSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (sessionToken: string) => {
      const res = await api.post("/sessions", { sessionToken });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Session diakhiri");
      qc.invalidateQueries({ queryKey: ["sessions"] });
    },
  });
}

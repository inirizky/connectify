"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { PortalSettings } from "@/lib/types";

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await api.get<{ settings: PortalSettings }>("/settings");
      return res.data.settings;
    },
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<PortalSettings>) => {
      const res = await api.patch<{ settings: PortalSettings }>("/settings", payload);
      return res.data.settings;
    },
    onSuccess: (settings) => {
      toast.success("Pengaturan disimpan");
      qc.setQueryData(["settings"], settings);
    },
  });
}

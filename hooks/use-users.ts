"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { UserRow } from "@/lib/types";

export function useUsers(enabled = true) {
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await api.get<{ users: UserRow[] }>("/users");
      return res.data.users;
    },
    enabled,
  });
}

type NewUser = {
  name: string;
  username: string;
  password: string;
  role: string;
};

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: NewUser) => {
      const res = await api.post("/users", payload);
      return res.data.user as UserRow;
    },
    onSuccess: (user) => {
      toast.success(`User ${user.name} dibuat`);
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const res = await api.patch(`/users/${id}`, { role });
      return res.data.user as UserRow;
    },
    onSuccess: (user) => {
      toast.success(`Role ${user.name} → ${user.role}`);
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useSetUserBanned() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, banned }: { id: string; banned: boolean }) => {
      const res = await api.patch(`/users/${id}`, { banned });
      return res.data.user as UserRow;
    },
    onSuccess: (user) => {
      toast.success(user.banned ? `${user.name} diblokir` : `Blokir ${user.name} dicabut`);
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["sessions"] });
    },
  });
}

export function useResetPassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, password }: { id: string; password: string }) => {
      const res = await api.post(`/users/${id}`, { password });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Password direset & session user ditarik");
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["sessions"] });
    },
  });
}

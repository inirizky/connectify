"use client";

import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowUpDown, Ban, CircleCheck, Loader2, MoreHorizontal, Plus, Shield, KeyRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCreateUser, useResetPassword, useSetUserBanned, useUpdateUserRole } from "@/hooks/use-users";
import { ROLE_ACCENT } from "@/lib/nav";
import { ROLES, ROLE_LABELS } from "@/lib/rbac";
import type { Role } from "@/lib/session-policy";
import type { UserRow } from "@/lib/types";
import { cn } from "@/lib/utils";

const fmtDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" });

function CreateUserDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("mahasiswa");
  const create = useCreateUser();

  function submit() {
    create.mutate(
      { name, username, password, role },
      {
        onSuccess: () => {
          setOpen(false);
          setName("");
          setUsername("");
          setPassword("");
        },
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4" /> Tambah user
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah user baru</DialogTitle>
          <DialogDescription>
            User dibuat admin, login memakai username + password ini.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cu-name">Nama lengkap</Label>
            <Input id="cu-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cu-username">NIM / NIP / kode tamu</Label>
            <Input
              id="cu-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="mis. 2210512001 atau TAMU-003"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cu-pass">Password</Label>
            <Input
              id="cu-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="min. 8 karakter"
            />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v as Role)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button onClick={submit} disabled={create.isPending}>
            {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Buat user
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ResetPasswordDialog({ user }: { user: UserRow }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const reset = useResetPassword();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <KeyRound className="h-4 w-4" /> Reset password
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset password {user.name}</DialogTitle>
          <DialogDescription>
            Semua session aktif user ini akan ditarik setelah reset.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor={`rp-${user.id}`}>Password baru</Label>
          <Input
            id={`rp-${user.id}`}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="min. 8 karakter"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button
            onClick={() =>
              reset.mutate(
                { id: user.id, password },
                {
                  onSuccess: () => {
                    setOpen(false);
                    setPassword("");
                  },
                }
              )
            }
            disabled={reset.isPending}
          >
            {reset.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function UsersTable({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId?: string;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const updateRole = useUpdateUserRole();
  const setBanned = useSetUserBanned();

  const columns = useMemo<ColumnDef<UserRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Nama",
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-medium">{row.original.name}</p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {row.original.username}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              className={cn("border-transparent", ROLE_ACCENT[row.original.role])}
            >
              {ROLE_LABELS[row.original.role]}
            </Badge>
            {row.original.banned && (
              <Badge variant="destructive" className="shadow-none">
                Dibanned
              </Badge>
            )}
          </div>
        ),
      },
      {
        accessorKey: "activeSessions",
        header: "Session aktif",
        cell: ({ row }) => (
          <span className="font-mono text-sm">{row.original.activeSessions}</span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 h-8 gap-1 px-2"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Dibuat <ArrowUpDown className="h-3 w-3" />
          </Button>
        ),
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs">
            {fmtDate.format(new Date(row.original.createdAt))}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Aksi</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>Ganti role</DropdownMenuLabel>
              {ROLES.filter((r) => r !== row.original.role).map((r) => (
                <DropdownMenuItem
                  key={r}
                  onClick={() =>
                    updateRole.mutate({ id: row.original.id, role: r })
                  }
                >
                  <Shield className="h-4 w-4" /> {ROLE_LABELS[r]}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              {row.original.id !== currentUserId &&
                (row.original.banned ? (
                  <DropdownMenuItem
                    disabled={setBanned.isPending}
                    onClick={() => setBanned.mutate({ id: row.original.id, banned: false })}
                  >
                    <CircleCheck className="h-4 w-4" /> Cabut blokir
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    disabled={setBanned.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Blokir ${row.original.name}? Semua session aktifnya akan diputus dan ia tidak bisa login lagi.`
                        )
                      ) {
                        setBanned.mutate({ id: row.original.id, banned: true });
                      }
                    }}
                  >
                    <Ban className="h-4 w-4" /> Blokir user
                  </DropdownMenuItem>
                ))}
              <ResetPasswordDialog user={row.original} />
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [updateRole, setBanned, currentUserId]
  );

  const table = useReactTable({
    data: users,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <CreateUserDialog />
      </div>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  Belum ada user.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

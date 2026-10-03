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
import { ArrowUpDown, Loader2, Monitor } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useRevokeSession } from "@/hooks/use-sessions";
import { ROLE_LABELS, ROLES } from "@/lib/rbac";
import { ROLE_ACCENT } from "@/lib/nav";
import type { SessionRow } from "@/lib/types";
import { cn } from "@/lib/utils";

const fmt = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

function shortUa(ua: string) {
  if (!ua || ua === "-") return "-";
  return ua.length > 44 ? `${ua.slice(0, 44)}…` : ua;
}

type Props = {
  rows: SessionRow[];
};

export function SessionsTable({ rows }: Props) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);
  const revoke = useRevokeSession();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (roleFilter !== "all" && r.role !== roleFilter) return false;
      if (statusFilter === "active" && !r.active) return false;
      if (statusFilter === "expired" && r.active) return false;
      if (q && !`${r.name} ${r.username}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, roleFilter, statusFilter]);

  const columns = useMemo<ColumnDef<SessionRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Pengguna",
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
          <Badge variant="outline" className={cn("border-transparent", ROLE_ACCENT[row.original.role])}>
            {ROLE_LABELS[row.original.role]}
          </Badge>
        ),
      },
      {
        accessorKey: "ip",
        header: "IP",
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.ip}</span>,
      },
      {
        accessorKey: "userAgent",
        header: "Perangkat",
        cell: ({ row }) => (
          <span className="block max-w-56 truncate font-mono text-xs text-muted-foreground" title={row.original.userAgent}>
            {shortUa(row.original.userAgent)}
          </span>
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
            Login <ArrowUpDown className="h-3 w-3" />
          </Button>
        ),
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs">
            {fmt.format(new Date(row.original.createdAt))}
          </span>
        ),
      },
      {
        accessorKey: "expiresAt",
        header: "Berakhir",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {fmt.format(new Date(row.original.expiresAt))}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.active ? (
            <Badge className="bg-emerald-500/15 text-emerald-600 shadow-none hover:bg-emerald-500/15 dark:text-emerald-400">
              Aktif
            </Badge>
          ) : (
            <Badge variant="secondary">Berakhir</Badge>
          ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const r = row.original;
          if (r.current) {
            return <Badge variant="outline">Perangkat ini</Badge>;
          }
          if (!r.active) return null;
          // Non-admin hanya menerima baris miliknya sendiri dari API;
          // server tetap mengulang pengecekan ownership.
          return (
            <Button
              variant="outline"
              size="sm"
              disabled={revoke.isPending}
              onClick={() => {
                if (window.confirm(`Akhiri session ${r.name} (${r.username})?`)) {
                  revoke.mutate(r.sessionToken);
                }
              }}
            >
              {revoke.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
              Akhiri
            </Button>
          );
        },
      },
    ],
    [revoke]
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Cari nama atau username…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="sm:w-40">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua role</SelectItem>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua status</SelectItem>
            <SelectItem value="active">Aktif</SelectItem>
            <SelectItem value="expired">Berakhir</SelectItem>
          </SelectContent>
        </Select>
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
                  <Monitor className="mx-auto mb-2 h-5 w-5 opacity-50" />
                  Belum ada session.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <p className="font-mono text-[11px] text-muted-foreground">
        {filtered.length} dari {rows.length} session · auto-refresh 5 detik
      </p>
    </div>
  );
}

import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
} from "better-auth/plugins/admin/access";

/**
 * Access control Better Auth admin plugin untuk role kampus.
 * Tanpa custom ac, plugin hanya mengenal "user"|"admin" —
 * di sini 4 role terdaftar sehingga setRole/createUser menerima mereka.
 * Hanya role admin yang diberi seluruh permission admin.
 */
export const ac = createAccessControl(defaultStatements);

export const appRoles = {
  admin: ac.newRole({ ...adminAc.statements }),
  mahasiswa: ac.newRole({}),
  dosen: ac.newRole({}),
  tamu: ac.newRole({}),
};

export type AppRole = keyof typeof appRoles;

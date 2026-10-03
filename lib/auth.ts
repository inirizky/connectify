import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { admin, username } from "better-auth/plugins";

import { prisma } from "@/lib/prisma";
import { ac, appRoles } from "@/lib/permissions";
import { getPortalSettings } from "@/lib/settings";
import {
  canStartSession,
  computeExpiresAt,
  type Role,
} from "@/lib/session-policy";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Semua user dibuat admin — registrasi mandiri ditutup.
    disableSignUp: true,
  },
  session: {
    // Durasi session sepenuhnya diatur admin saat login (session.create.before);
    // refresh otomatis dimatikan agar tidak menimpa expiresAt.
    disableSessionRefresh: true,
  },
  plugins: [
    username({
      // NIM/NIP/TAMU-001: izinkan tanda hubung, pertahankan huruf besar.
      usernameValidator: (u) => /^[A-Za-z0-9._-]+$/.test(u),
      usernameNormalization: false,
    }),
    // Plugin admin yang menguasai field `role` (default "tamu" di sini);
    // custom ac+roles agar 4 role kampus dikenal (bukan cuma user|admin).
    admin({ ac, roles: appRoles, defaultRole: "tamu" }),
  ],
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const [user, settings, activeCount] = await Promise.all([
            prisma.user.findUnique({
              where: { id: session.userId },
              select: { role: true },
            }),
            getPortalSettings(),
            prisma.session.count({
              where: { userId: session.userId, expiresAt: { gt: new Date() } },
            }),
          ]);

          const role = (user?.role ?? "tamu") as Role;
          const check = canStartSession({
            role,
            activeCount,
            maxSessions: settings.guestMaxSessions,
          });
          if (!check.allowed) {
            throw new APIError("FORBIDDEN", { message: check.reason });
          }

          return {
            data: {
              ...session,
              expiresAt: computeExpiresAt(new Date(), settings.sessionDurationHours),
            },
          };
        },
      },
    },
  },
});

export type AppAuth = typeof auth;

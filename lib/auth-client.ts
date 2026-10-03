import { createAuthClient } from "better-auth/react";
import { adminClient, usernameClient } from "better-auth/client/plugins";

import { ac, appRoles } from "@/lib/permissions";

export const authClient = createAuthClient({
  plugins: [
    usernameClient(),
    adminClient({ ac, roles: appRoles }),
  ],
});

export type SessionUser = typeof authClient.$Infer.Session.user;

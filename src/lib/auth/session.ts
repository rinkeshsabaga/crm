// src/lib/auth/session.ts
// Mock session — SWAP: Replace with NextAuth.js getServerSession() or Clerk auth()

import type { User } from "@/lib/db/schema";
import { getUser, DEMO_TENANT_ID } from "@/lib/db/store";

export interface Session {
  tenantId: string;
  userId: string;
  user: User;
  role: "admin" | "member" | "viewer";
}

export async function getSession(): Promise<Session> {
  // SWAP: const session = await getServerSession(authOptions);
  const user = getUser(DEMO_TENANT_ID);
  return {
    tenantId: DEMO_TENANT_ID,
    userId: user.id,
    user,
    role: user.role as Session["role"],
  };
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  // SWAP: if (!session) redirect('/login');
  return session;
}

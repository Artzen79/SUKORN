import { auth } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/roles";

/** Guard for admin API routes. Returns the session, or null when not an admin. */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") return null;
  return session;
}

/** Only the super admin — used for privilege changes. */
export async function requireSuperAdmin() {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.email)) return null;
  return session;
}

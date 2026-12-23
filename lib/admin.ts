import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { sessionClient } from "@/lib/supabase/server";

/** Returns a client acting as the verified admin, or redirects to the login page. */
export async function requireAdmin() {
  await connection(); // per request, never prerendered
  if (!isSupabaseConfigured) redirect("/admin/login");
  const db = await sessionClient();
  const { data: { user } } = await db.auth.getUser(); // verified with the auth server
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await db.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/login?denied=1");
  return { db, user };
}

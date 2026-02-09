import { UserRole } from "@/lib/roles";
import { createClient } from "@/utils/server";

export { UserRole };

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Resolves role for a given user id using admins and teachers tables.
 * Caller must pass an already-created Supabase client and the user's id.
 */
export async function getRoleForUserId(
  client: ServerSupabaseClient,
  userId: string
): Promise<UserRole | null> {
  const [adminRes, teacherRes] = await Promise.all([
    client.from("admins").select("id").eq("user_id", userId).maybeSingle(),
    client.from("teachers").select("id").eq("user_id", userId).maybeSingle(),
  ]);

  if (adminRes.data) return UserRole.ADMIN;
  if (teacherRes.data) return UserRole.TEACHER;
  return null;
}

/**
 * Resolves the current user's role from the session (admins and teachers tables).
 * Returns null if not authenticated or not in either table.
 */
export async function getCurrentUserRole(): Promise<UserRole | null> {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user?.id) {
    return null;
  }

  return getRoleForUserId(client, user.id);
}

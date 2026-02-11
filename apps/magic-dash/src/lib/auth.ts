import { type Admin, UserRole } from "@/lib/roles";
import { createClient } from "@/utils/server";
import { NextResponse } from "next/server";

export { UserRole };

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Require an authenticated admin. Use in admin-only API routes (e.g. PATCH).
 * Returns either the supabase client and admin row, or an error NextResponse to return.
 */
export async function requireAdminAuth(): Promise<
  | { ok: true; supabase: ServerSupabaseClient; admin: Pick<Admin, "id" | "organization_id"> }
  | { ok: false; response: NextResponse }
> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return {
      ok: false,
      response: NextResponse.json({ error: userError.message }, { status: 500 }),
    };
  }

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("id, organization_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    return {
      ok: false,
      response: NextResponse.json({ error: adminError.message }, { status: 500 }),
    };
  }

  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Admin access required" }, { status: 403 }),
    };
  }

  return { ok: true, supabase, admin };
}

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

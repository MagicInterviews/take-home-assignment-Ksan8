import { requireAdminAuth } from "@/lib/auth";
import { parseGradeLevelsBody } from "@/lib/gradeLevels";
import { NextResponse } from "next/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminAuth();
  if (!auth.ok) return auth.response;

  const { supabase } = auth;
  const { id: teacherId } = await params;
  const body = await request.json().catch(() => ({}));
  const grade_levels = parseGradeLevelsBody(body);

  const { data: teacher, error: fetchError } = await supabase
    .from("teachers")
    .select("id, organization_id")
    .eq("id", teacherId)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!teacher) {
    return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
  }

  if (teacher.organization_id !== auth.admin.organization_id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error: updateError } = await supabase
    .from("teachers")
    .update({ grade_levels })
    .eq("id", teacherId)
    .eq("organization_id", auth.admin.organization_id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

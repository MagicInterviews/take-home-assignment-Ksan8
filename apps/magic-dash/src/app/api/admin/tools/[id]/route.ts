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
  const { id: toolId } = await params;
  const body = await request.json().catch(() => ({}));
  const grade_levels = parseGradeLevelsBody(body);

  const { data: tool, error: fetchError } = await supabase
    .from("tools")
    .select("id")
    .eq("id", toolId)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!tool) {
    return NextResponse.json({ error: "Tool not found" }, { status: 404 });
  }

  const { error: updateError } = await supabase
    .from("tools")
    .update({ grade_levels })
    .eq("id", toolId);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

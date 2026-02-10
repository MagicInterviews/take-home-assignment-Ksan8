import { createClient } from "@/utils/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: teacher, error: teacherError } = await supabase
    .from("teachers")
    .select("id, name, active, organization_id, organizations ( name )")
    .eq("user_id", user.id)
    .maybeSingle();

  if (teacherError) {
    return NextResponse.json({ error: teacherError.message }, { status: 500 });
  }

  let organizationName = "Your Organization";
  if (!teacher) {
    const { data: admin, error: adminError } = await supabase
      .from("admins")
      .select("id, name, organization_id, organizations ( name )")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) {
      return NextResponse.json({ error: adminError.message }, { status: 500 });
    }
    if (!admin) {
      return NextResponse.json({ error: "Teacher access required" }, { status: 403 });
    }
    organizationName = admin?.organizations?.name ?? organizationName;
  } else {
    organizationName = teacher.organizations?.name ?? organizationName;
  }

  // For teachers: only fetch tools that are not disabled for this teacher.
  // Admins see all tools.
  let toolsQuery = supabase
    .from("tools")
    .select("id, name, description, created_at, updated_at, grade_levels");

  if (teacher) {
    const { data: disabledRows, error: disabledError } = await supabase
      .from("teacher_tools")
      .select("tool_id")
      .eq("teacher_id", teacher.id)
      .eq("disabled", true);

    if (disabledError) {
      return NextResponse.json({ error: disabledError.message }, { status: 500 });
    }

    const disabledToolIds = (disabledRows ?? []).map((r) => r.tool_id);
    if (disabledToolIds.length > 0) {
      const excludedList = `(${disabledToolIds.map((id) => `"${id}"`).join(",")})`;
      toolsQuery = toolsQuery.not("id", "in", excludedList);
    }
  }

  const { data: tools, error: toolsError } = await toolsQuery;

  if (toolsError) {
    return NextResponse.json({ error: toolsError.message }, { status: 500 });
  }

  return NextResponse.json({
    tools: tools ?? [],
    teacherName: teacher?.name || "All Teachers",
    organizationName,
    teacherActive: teacher?.active ?? true,
  });
}

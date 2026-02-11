import { AppHeader } from "@/app/components/AppHeader";
import { getCurrentUserRole } from "@/lib/auth";
import { fetchToolsData } from "@/lib/tools";
import { redirect } from "next/navigation";
import { ToolList } from "./ToolList";

export default async function ToolsPage() {
  const [role, { response, data }] = await Promise.all([
    getCurrentUserRole(),
    fetchToolsData(),
  ]);

  if (response.status === 401) redirect("/login");
  if (!response.ok) redirect("/error");

  return (
    <>
      <AppHeader role={role} />
      <ToolList
        tools={data.tools ?? []}
        teacherName={data?.teacherName}
        organizationName={data?.organizationName}
        teacherActive={data?.teacherActive}
        role={role}
      />
    </>
  );
}

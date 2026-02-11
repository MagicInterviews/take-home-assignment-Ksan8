import { AppHeader } from "@/app/components/AppHeader";
import { fetchAdminData } from "@/lib/admin";
import { getCurrentUserRole, UserRole } from "@/lib/auth";
import { redirect } from "next/navigation";
import { NoAccess } from "./NoAccess";
import { TeacherList } from "./TeacherList";

export default async function AdminPage() {
  const [role, { response, data }] = await Promise.all([
    getCurrentUserRole(),
    fetchAdminData(),
  ]);

  if (response.status === 401) redirect("/login");
  if (role === UserRole.TEACHER) redirect("/tools");
  if (response.status === 403) return <NoAccess />;

  if (!response.ok) redirect("/error");

  return (
    <>
      <AppHeader role={role} />
      <TeacherList
        teachers={data?.teachers ?? []}
        organizationName={data?.organizationName}
      />
    </>
  );
}

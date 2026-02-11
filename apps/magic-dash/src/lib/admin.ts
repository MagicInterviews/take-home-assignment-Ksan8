import type { GradeLevel } from "@/lib/gradeLevels";
import { request } from "./request";
import { Tool } from "./tools";
import { Teacher } from "./roles";

export type AdminData = {
  organizationName: string;
  teachers: Teacher[];
  tools: Tool[];
};

const defaultAdminData: AdminData = {
  organizationName: '',
  teachers: [],
  tools: [],
};

export async function fetchAdminData() {
  const response = await request('api/admin');
  const data: AdminData = response.ok ? await response.json() : defaultAdminData;
  return { response, data };
}

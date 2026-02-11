import type { GradeLevel } from "@/lib/gradeLevels";
import { request } from "./request";

export type Tool = {
  id: string;
  name: string;
  description: string | null;
  created_at: string | null;
  updated_at: string | null;
  grade_levels: GradeLevel[] | null;
};

export type ToolsData = {
  teacherName: string;
  organizationName: string;
  teacherActive: boolean;
  tools: Tool[];
}

const defaultToolsData: ToolsData = {
  teacherName: '',
  organizationName: '',
  teacherActive: true,
  tools: [],
};

export async function fetchToolsData() {
  const response = await request('api/tools');
  const data: ToolsData = response.ok ? await response.json() : defaultToolsData;
  return { response, data };
}

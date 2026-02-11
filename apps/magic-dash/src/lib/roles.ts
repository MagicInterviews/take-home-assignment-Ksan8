import { GradeLevel } from "./gradeLevels";

/**
 * User role enum. Kept in a separate file so client components can import it
 * without pulling in server-only code (auth, createClient, next/headers).
 */
export enum UserRole {
  ADMIN = "admin",
  TEACHER = "teacher",
}

export type Teacher = {
  id: string;
  name: string;
  active: boolean;
  organization_id: string;
  grade_levels: GradeLevel[] | null;
};

export type Admin = {
  id: string;
  name: string;
  organization_id: string;
};

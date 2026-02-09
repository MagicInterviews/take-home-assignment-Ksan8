/**
 * User role enum. Kept in a separate file so client components can import it
 * without pulling in server-only code (auth, createClient, next/headers).
 */
export enum UserRole {
  ADMIN = "admin",
  TEACHER = "teacher",
}

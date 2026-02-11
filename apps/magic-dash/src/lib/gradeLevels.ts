/**
 * Allowed grade levels: pre-K, K, 1 through 12.
 * Use this for validation and UI (dropdowns, filters).
 */
export const GRADE_LEVELS = [
  "pre-K",
  "K",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
] as const;

export type GradeLevel = (typeof GRADE_LEVELS)[number];

const gradeLevelSet = new Set<string>(GRADE_LEVELS);

/** Returns true if `value` is one of the allowed grade levels. */
export function isGradeLevel(value: string): value is GradeLevel {
  return gradeLevelSet.has(value);
}

/** Validates an array of strings; returns only those that are valid grade levels. */
export function filterValidGradeLevels(values: string[]): GradeLevel[] {
  return values.filter(isGradeLevel);
}

/** Parse and validate grade_levels from a request body (e.g. PATCH). Returns only valid values. */
export function parseGradeLevelsBody(body: unknown): GradeLevel[] {
  const b = body as { grade_levels?: unknown[] } | null | undefined;
  const raw = Array.isArray(b?.grade_levels) ? b.grade_levels : [];
  return filterValidGradeLevels(raw.map((v) => String(v)));
}

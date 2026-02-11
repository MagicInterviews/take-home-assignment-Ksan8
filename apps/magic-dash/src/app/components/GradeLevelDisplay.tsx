import type { GradeLevel } from "@/lib/gradeLevels";
import { cn } from "@magic-dash/ui";

type GradeLevelDisplayProps = {
  gradeLevels: GradeLevel[] | null;
  className?: string;
};

export function GradeLevelDisplay({ gradeLevels, className }: GradeLevelDisplayProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {(gradeLevels?.length ?? 0) > 0 ? (
        (gradeLevels ?? []).map((g) => (
          <span
            key={g}
            className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
          >
            {g}
          </span>
        ))
      ) : (
        <span className="text-xs text-gray-500">No grade levels set</span>
      )}
    </div>
  );
}

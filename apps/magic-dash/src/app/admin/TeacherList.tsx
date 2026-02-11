"use client";

import { GradeLevelEditor } from "@/app/components/GradeLevelEditor";
import type { GradeLevel } from "@/lib/gradeLevels";
import type { Teacher } from "@/lib/roles";
import { Card, cn, SearchTextField } from "@magic-dash/ui";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type TeacherListProps = {
  teachers: Teacher[];
  organizationName: string;
};

export function TeacherList({ teachers, organizationName }: TeacherListProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const visibleTeachers = useMemo(() => {
    if (!normalizedQuery) return teachers;

    return teachers.filter((teacher) => {
      const haystack = `${teacher.name}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, teachers]);

  async function saveTeacherGradeLevels(teacherId: string, gradeLevels: GradeLevel[]) {
    const res = await fetch(`/api/admin/teachers/${teacherId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grade_levels: gradeLevels }),
    });
    if (!res.ok) throw new Error("Failed to save");
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Organization
          </p>
          <h1 className="text-2xl font-semibold">{organizationName}</h1>
          <p className="text-sm text-gray-600">
            {teachers.length} teachers
          </p>
        </div>
        <SearchTextField
          name="teacher-search"
          onSubmit={(event) => event.preventDefault()}
          controlProps={{
            value: query,
            onChange: (event) => setQuery(event.currentTarget.value),
            placeholder: "Search teachers",
          }}
        />
      </div>
      <div className="mt-6 grid gap-4">
        {visibleTeachers.length === 0 ? (
          <p className="text-sm text-gray-600">
            No teachers match this search.
          </p>
        ) : (
          visibleTeachers.map((teacher) => (
            <Card
              key={teacher.id}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <Card.Title>{teacher.name}</Card.Title>
                <GradeLevelEditor
                  current={teacher.grade_levels}
                  resourceId={teacher.id}
                  onSave={saveTeacherGradeLevels}
                />
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-xs font-semibold border",
                  teacher.active
                    ? "border-emerald-300 bg-emerald-100 text-emerald-700"
                    : "border-amber-300 bg-amber-100 text-amber-700"
                )}
              >
                {teacher.active ? "Active" : "Inactive"}
              </span>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

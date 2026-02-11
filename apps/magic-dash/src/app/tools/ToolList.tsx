"use client";

import { GradeLevelEditor } from "@/app/components/GradeLevelEditor";
import { GRADE_LEVELS, type GradeLevel } from "@/lib/gradeLevels";
import type { Tool } from "@/lib/tools";
import { UserRole } from "@/lib/roles";
import { Card, SearchTextField, SelectField } from "@magic-dash/ui";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type ToolListProps = {
  tools: Tool[];
  teacherName: string;
  organizationName: string;
  teacherActive: boolean;
  role?: UserRole | null;
};

export function ToolList({
  tools,
  teacherName,
  organizationName,
  teacherActive,
  role,
}: ToolListProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState<GradeLevel | "">("");
  const normalizedQuery = query.trim().toLowerCase();
  const isAdmin = role === UserRole.ADMIN;

  const visibleTools = useMemo(() => {
    let list = tools;

    if (normalizedQuery) {
      list = list.filter((tool) => {
        const haystack = `${tool.name} ${tool.description ?? ""}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      });
    }

    if (gradeFilter) {
      list = list.filter((tool) =>
        tool.grade_levels?.includes(gradeFilter)
      );
    }

    return list;
  }, [normalizedQuery, gradeFilter, tools]);

  async function saveToolGradeLevels(toolId: string, gradeLevels: GradeLevel[]) {
    const res = await fetch(`/api/admin/tools/${toolId}`, {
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
            {organizationName}
          </p>
          <h1 className="text-2xl font-semibold">Tools for {teacherName}</h1>
          <p className="text-sm text-gray-600">
            {tools.length} tools assigned
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-4">
          <SelectField
            label="Grade level"
            labelClassName="sr-only"
            name="grade-filter"
            value={gradeFilter}
            onChange={(e) => setGradeFilter((e.target.value || "") as GradeLevel | "")}
          >
            <option value="">All grades</option>
            {GRADE_LEVELS.map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </SelectField>
          <SearchTextField
            name="tool-search"
            onSubmit={(event) => event.preventDefault()}
            controlProps={{
              value: query,
              onChange: (event) => setQuery(event.currentTarget.value),
              placeholder: "Search by tool name",
            }}
          />
        </div>
      </div>
      {!teacherActive && (
        <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This teacher account is currently inactive. Access to tools may be limited.
        </div>
      )}
      <div className="mt-6 grid gap-4">
        {visibleTools.length === 0 ? (
          <p className="text-sm text-gray-600">
            No tools match this search.
          </p>
        ) : (
          visibleTools.map((tool) => (
            <Card key={tool.id} className="space-y-2">
              <Card.Title>{tool.name}</Card.Title>
              <Card.Subtitle>{tool.description ?? "No description yet."}</Card.Subtitle>
              <div className="flex flex-wrap items-center gap-2">
                {(tool.grade_levels?.length ?? 0) > 0 ? (
                  (tool.grade_levels ?? []).map((g) => (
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
              {isAdmin && (
                <GradeLevelEditor
                  current={tool.grade_levels}
                  resourceId={tool.id}
                  onSave={saveToolGradeLevels}
                />
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

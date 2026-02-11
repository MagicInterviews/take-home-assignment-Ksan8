"use client";

import { GRADE_LEVELS, type GradeLevel } from "@/lib/gradeLevels";
import { Button } from "@magic-dash/ui";
import { useState } from "react";

type GradeLevelEditorProps = {
  current: GradeLevel[] | null;
  resourceId: string;
  onSave: (id: string, gradeLevels: GradeLevel[]) => Promise<void>;
  label?: string;
};

export function GradeLevelEditor({
  current,
  resourceId,
  onSave,
  label = "Grade levels",
}: GradeLevelEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [selected, setSelected] = useState<GradeLevel[]>(current ?? []);
  const [saving, setSaving] = useState(false);

  function startEditing() {
    setSelected(current ?? []);
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setSelected(current ?? []);
  }

  function toggleGrade(grade: GradeLevel) {
    setSelected((prev) =>
      prev.includes(grade) ? prev.filter((g) => g !== grade) : [...prev, grade]
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(resourceId, selected);
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  }

  if (isEditing) {
    return (
      <div className="mt-2 space-y-2">
        <p className="text-xs font-medium text-gray-600">{label}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {GRADE_LEVELS.map((grade) => (
            <label
              key={grade}
              className="flex cursor-pointer items-center gap-1.5 text-sm"
            >
              <input
                type="checkbox"
                checked={selected.includes(grade)}
                onChange={() => toggleGrade(grade)}
                className="rounded border-gray-300"
              />
              <span>{grade}</span>
            </label>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <Button
            type="button"
            variant="primary"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? "Saving…" : "Save"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={saving}
            onClick={cancelEditing}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2">
      {(current?.length ?? 0) > 0 ? (
        (current ?? []).map((g) => (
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
      <button
        type="button"
        onClick={startEditing}
        className="text-xs text-blue-600 hover:underline"
      >
        Edit
      </button>
    </div>
  );
}

-- Add grade_levels to tools. Multiple grade levels per tool: pre-K, K, 1..12.
ALTER TABLE tools
  ADD COLUMN grade_levels text[] DEFAULT '{}';

-- Only allow values: pre-K, K, 1, 2, ..., 12 (each element of grade_levels must be in this set).
ALTER TABLE tools
  ADD CONSTRAINT tools_grade_levels_check
  CHECK (grade_levels <@ ARRAY['pre-K','K','1','2','3','4','5','6','7','8','9','10','11','12']::text[]);

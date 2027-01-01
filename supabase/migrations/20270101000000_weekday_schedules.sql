ALTER TABLE public.habits
  ADD COLUMN IF NOT EXISTS scheduled_days smallint[] NOT NULL DEFAULT ARRAY[1,3,5]::smallint[];
ALTER TABLE public.skills
  ADD COLUMN IF NOT EXISTS scheduled_days smallint[] NOT NULL DEFAULT ARRAY[1,3,5]::smallint[];

UPDATE public.habits
SET scheduled_days = CASE weekly_goal
  WHEN 1 THEN ARRAY[1]::smallint[]
  WHEN 2 THEN ARRAY[1,4]::smallint[]
  WHEN 3 THEN ARRAY[1,3,5]::smallint[]
  WHEN 4 THEN ARRAY[1,2,4,5]::smallint[]
  WHEN 5 THEN ARRAY[1,2,3,4,5]::smallint[]
  WHEN 6 THEN ARRAY[1,2,3,4,5,6]::smallint[]
  ELSE ARRAY[1,2,3,4,5,6,7]::smallint[]
END
WHERE scheduled_days = ARRAY[1,3,5]::smallint[] AND weekly_goal <> 3;

ALTER TABLE public.habits
  ADD CONSTRAINT habits_scheduled_days_valid CHECK (
    cardinality(scheduled_days) BETWEEN 1 AND 7
    AND scheduled_days <@ ARRAY[1,2,3,4,5,6,7]::smallint[]
  );
ALTER TABLE public.skills
  ADD CONSTRAINT skills_scheduled_days_valid CHECK (
    cardinality(scheduled_days) BETWEEN 1 AND 7
    AND scheduled_days <@ ARRAY[1,2,3,4,5,6,7]::smallint[]
  );

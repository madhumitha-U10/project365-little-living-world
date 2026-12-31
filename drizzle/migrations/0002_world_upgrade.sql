ALTER TABLE public.profiles
  ADD COLUMN doll_room text,
  ADD COLUMN doll_activity text,
  ADD COLUMN doll_moved_at timestamptz,
  ADD CONSTRAINT profiles_doll_room_known CHECK (doll_room IS NULL OR doll_room IN ('bedroom','study','kitchen','garden','memory')),
  ADD CONSTRAINT profiles_doll_activity_known CHECK (doll_activity IS NULL OR doll_activity IN ('resting','reading','cooking','gardening','remembering','dancing','painting','waving'));
GRANT UPDATE (doll_room, doll_activity, doll_moved_at) ON public.profiles TO authenticated;

ALTER TABLE public.journal_entries
  ADD COLUMN template text NOT NULL DEFAULT 'free',
  ADD COLUMN sections jsonb NOT NULL DEFAULT '[]',
  ADD COLUMN extra_photos text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.skills
  ADD COLUMN parent_id uuid,
  ADD COLUMN track text,
  ADD CONSTRAINT skills_id_user_key UNIQUE (id, user_id),
  ADD CONSTRAINT skills_not_own_parent CHECK (parent_id IS NULL OR parent_id <> id);
ALTER TABLE public.skills ADD CONSTRAINT skills_parent_fkey FOREIGN KEY (parent_id, user_id) REFERENCES public.skills (id, user_id) ON DELETE CASCADE;
CREATE INDEX skills_parent_idx ON public.skills (parent_id, user_id);

CREATE TABLE public.skill_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  done_on date,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (skill_id, user_id) REFERENCES public.skills (id, user_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skill_milestones TO authenticated;
GRANT ALL ON public.skill_milestones TO service_role;
ALTER TABLE public.skill_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People manage their own skill milestones" ON public.skill_milestones FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE INDEX skill_milestones_user_idx ON public.skill_milestones (user_id, created_at);
CREATE INDEX skill_milestones_skill_idx ON public.skill_milestones (skill_id, user_id);

CREATE TABLE public.skill_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('certificate','project')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  note text NOT NULL DEFAULT '',
  url text,
  file_path text,
  earned_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (skill_id, user_id) REFERENCES public.skills (id, user_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skill_evidence TO authenticated;
GRANT ALL ON public.skill_evidence TO service_role;
ALTER TABLE public.skill_evidence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People manage their own certificates and projects" ON public.skill_evidence FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE INDEX skill_evidence_user_idx ON public.skill_evidence (user_id, earned_on desc);
CREATE INDEX skill_evidence_skill_idx ON public.skill_evidence (skill_id, user_id);

CREATE TABLE public.monthly_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  month date NOT NULL CHECK (extract(day FROM month) = 1),
  kind text NOT NULL CHECK (kind IN ('goal','mission')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  note text NOT NULL DEFAULT '',
  target integer NOT NULL DEFAULT 1 CHECK (target BETWEEN 1 AND 10000),
  progress integer NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= target),
  unit text NOT NULL DEFAULT '',
  done_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.monthly_goals TO authenticated;
GRANT ALL ON public.monthly_goals TO service_role;
ALTER TABLE public.monthly_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People manage their own monthly goals" ON public.monthly_goals FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE INDEX monthly_goals_user_idx ON public.monthly_goals (user_id, month desc);
CREATE TRIGGER monthly_goals_touch_updated_at BEFORE UPDATE ON public.monthly_goals FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.scrapbooks (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  month date NOT NULL CHECK (extract(day FROM month) = 1),
  seed integer NOT NULL,
  symbol text NOT NULL,
  include_photos boolean NOT NULL DEFAULT true,
  include_words boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, month)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scrapbooks TO authenticated;
GRANT ALL ON public.scrapbooks TO service_role;
ALTER TABLE public.scrapbooks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People manage their own scrapbooks" ON public.scrapbooks FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.scrapbook_meanings (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  month date NOT NULL,
  meaning text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, month)
);
GRANT SELECT ON public.scrapbook_meanings TO authenticated;
GRANT ALL ON public.scrapbook_meanings TO service_role;
ALTER TABLE public.scrapbook_meanings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Meanings open after 365 days" ON public.scrapbook_meanings FOR SELECT TO authenticated USING (
  user_id = (select auth.uid())
  AND (select s.journey_start_date + 365 <= current_date FROM public.journey_settings s WHERE s.user_id = (select auth.uid()))
);

CREATE TABLE public.reminder_settings (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  weekly_enabled boolean NOT NULL DEFAULT true,
  weekday integer NOT NULL DEFAULT 0 CHECK (weekday BETWEEN 0 AND 6),
  hour integer NOT NULL DEFAULT 18 CHECK (hour BETWEEN 0 AND 23),
  timezone text NOT NULL DEFAULT 'UTC',
  monthly_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reminder_settings TO authenticated;
GRANT INSERT (user_id, weekly_enabled, weekday, hour, timezone, monthly_enabled), UPDATE (user_id, weekly_enabled, weekday, hour, timezone, monthly_enabled) ON public.reminder_settings TO authenticated;
GRANT ALL ON public.reminder_settings TO service_role;
ALTER TABLE public.reminder_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People manage their own reminder settings" ON public.reminder_settings FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.check_reminder_timezone() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_timezone_names WHERE name = NEW.timezone) THEN
    NEW.timezone := 'UTC';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END; $$;
CREATE TRIGGER reminder_settings_check BEFORE INSERT OR UPDATE ON public.reminder_settings FOR EACH ROW EXECUTE FUNCTION public.check_reminder_timezone();

CREATE TABLE public.notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('weekly','monthly')),
  period_key text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  pushed_at timestamptz,
  UNIQUE (user_id, kind, period_key)
);
GRANT SELECT ON public.notices TO authenticated;
GRANT UPDATE (read_at) ON public.notices TO authenticated;
GRANT ALL ON public.notices TO service_role;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own notices" ON public.notices FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can mark their own notices as read" ON public.notices FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE INDEX notices_user_idx ON public.notices (user_id, created_at desc);
CREATE INDEX notices_unpushed_idx ON public.notices (created_at) WHERE pushed_at IS NULL;

CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  endpoint text NOT NULL CHECK (char_length(endpoint) < 1000 AND endpoint LIKE 'https://%'),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, endpoint)
);
GRANT SELECT, INSERT, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People manage their own devices" ON public.push_subscriptions FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

-- Writes each weekly or monthly notice once, when its moment has passed in the person's own time zone.
CREATE OR REPLACE FUNCTION public.create_due_notices(p_user uuid DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  s record;
  v_local timestamp;
  v_slot timestamp;
  v_from date;
  v_to date;
  v_pages integer;
  v_checks integer;
  v_minutes integer;
  v_memories integer;
  v_made integer := 0;
  v_rows integer;
BEGIN
  FOR s IN SELECT * FROM public.reminder_settings WHERE p_user IS NULL OR user_id = p_user LOOP
    v_local := now() AT TIME ZONE s.timezone;
    IF s.weekly_enabled THEN
      v_slot := date_trunc('day', v_local) - make_interval(days => (extract(dow FROM v_local)::integer - s.weekday + 7) % 7) + make_interval(hours => s.hour);
      IF v_slot > v_local THEN v_slot := v_slot - interval '7 days'; END IF;
      IF v_slot > (s.updated_at AT TIME ZONE s.timezone)
        AND NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = s.user_id AND n.kind = 'weekly' AND n.period_key = to_char(v_slot, 'YYYY-MM-DD')) THEN
        v_to := v_slot::date;
        v_from := v_to - 6;
        SELECT count(*) INTO v_pages FROM public.journal_entries WHERE user_id = s.user_id AND entry_date BETWEEN v_from AND v_to;
        SELECT count(*) INTO v_checks FROM public.habit_logs WHERE user_id = s.user_id AND log_date BETWEEN v_from AND v_to;
        SELECT coalesce(sum(minutes), 0) INTO v_minutes FROM public.skill_sessions WHERE user_id = s.user_id AND session_date BETWEEN v_from AND v_to;
        INSERT INTO public.notices (user_id, kind, period_key, title, body) VALUES (
          s.user_id, 'weekly', to_char(v_slot, 'YYYY-MM-DD'), 'Your week, gathered up',
          CASE WHEN v_pages + v_checks + v_minutes = 0 THEN 'A quiet week, and that is fine. Your little world has kept a light on.'
          ELSE concat_ws(', ',
            CASE WHEN v_pages > 0 THEN v_pages || CASE WHEN v_pages = 1 THEN ' journal page' ELSE ' journal pages' END END,
            CASE WHEN v_checks > 0 THEN v_checks || CASE WHEN v_checks = 1 THEN ' habit check-in' ELSE ' habit check-ins' END END,
            CASE WHEN v_minutes > 0 THEN v_minutes || ' minutes of practice' END) || '. Come and see how it looks.' END
        ) ON CONFLICT DO NOTHING;
        GET DIAGNOSTICS v_rows = ROW_COUNT;
        v_made := v_made + v_rows;
      END IF;
    END IF;
    IF s.monthly_enabled THEN
      v_from := (date_trunc('month', v_local) - interval '1 month')::date;
      v_to := (date_trunc('month', v_local) - interval '1 day')::date;
      IF NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = s.user_id AND n.kind = 'monthly' AND n.period_key = to_char(v_from, 'YYYY-MM')) THEN
        SELECT count(*) INTO v_pages FROM public.journal_entries WHERE user_id = s.user_id AND entry_date BETWEEN v_from AND v_to;
        SELECT count(*) INTO v_checks FROM public.habit_logs WHERE user_id = s.user_id AND log_date BETWEEN v_from AND v_to;
        SELECT coalesce(sum(minutes), 0) INTO v_minutes FROM public.skill_sessions WHERE user_id = s.user_id AND session_date BETWEEN v_from AND v_to;
        SELECT count(*) INTO v_memories FROM public.memories WHERE user_id = s.user_id AND memory_date BETWEEN v_from AND v_to;
        IF v_pages + v_checks + v_minutes + v_memories > 0 THEN
          INSERT INTO public.notices (user_id, kind, period_key, title, body) VALUES (
            s.user_id, 'monthly', to_char(v_from, 'YYYY-MM'), 'Your ' || to_char(v_from, 'FMMonth') || ' report is ready',
            'Photos, highlights and graphs from the whole month, with a scrapbook page to go with it.'
          ) ON CONFLICT DO NOTHING;
          GET DIAGNOSTICS v_rows = ROW_COUNT;
          v_made := v_made + v_rows;
        END IF;
      END IF;
    END IF;
  END LOOP;
  RETURN v_made;
END; $$;
REVOKE ALL ON FUNCTION public.create_due_notices(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_due_notices(uuid) TO service_role;

-- Lets a signed-in person catch up on their own notices as soon as they open the app.
CREATE OR REPLACE FUNCTION public.check_my_notices(p_timezone text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_user uuid := auth.uid();
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  INSERT INTO public.reminder_settings (user_id, timezone) VALUES (v_user, p_timezone) ON CONFLICT (user_id) DO NOTHING;
  PERFORM public.create_due_notices(v_user);
END; $$;
REVOKE ALL ON FUNCTION public.check_my_notices(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.check_my_notices(text) TO authenticated;

-- Finds the exact moment a gift was earned. Runs as the caller, so it only ever sees their own rows.
CREATE OR REPLACE FUNCTION public.reward_story(p_key text)
RETURNS TABLE (source_type text, label text, happened_at timestamptz, stars_after bigint, journal bigint, habit bigint, skill bigint, memory bigint, reflection bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public, pg_temp AS $$
  WITH target AS (SELECT required_stars FROM public.reward_catalog WHERE key = p_key),
  running AS (
    SELECT e.*, sum(e.points) OVER w AS total,
      count(*) FILTER (WHERE e.source_type = 'journal') OVER w AS j,
      count(*) FILTER (WHERE e.source_type = 'habit') OVER w AS h,
      count(*) FILTER (WHERE e.source_type = 'skill') OVER w AS s,
      count(*) FILTER (WHERE e.source_type = 'memory') OVER w AS m,
      count(*) FILTER (WHERE e.source_type = 'reflection') OVER w AS r
    FROM public.progress_events e
    WHERE e.user_id = (select auth.uid())
    WINDOW w AS (ORDER BY e.created_at, e.id)
  ),
  hit AS (SELECT running.* FROM running, target WHERE target.required_stars > 0 AND running.total >= target.required_stars ORDER BY running.created_at, running.id LIMIT 1)
  SELECT hit.source_type,
    CASE hit.source_type
      WHEN 'journal' THEN (SELECT coalesce(nullif(x.title, ''), 'A page from ' || to_char(x.entry_date, 'FMDD FMMonth')) FROM public.journal_entries x WHERE x.id = hit.source_id)
      WHEN 'habit' THEN (SELECT b.name FROM public.habit_logs l JOIN public.habits b ON b.id = l.habit_id WHERE l.user_id = hit.user_id AND md5(l.habit_id::text || l.log_date::text)::uuid = hit.source_id)
      WHEN 'skill' THEN (SELECT k.name || ', ' || x.minutes || ' minutes' FROM public.skill_sessions x JOIN public.skills k ON k.id = x.skill_id WHERE x.id = hit.source_id)
      WHEN 'memory' THEN (SELECT x.title FROM public.memories x WHERE x.id = hit.source_id)
      WHEN 'reflection' THEN (SELECT 'Day ' || x.day_index FROM public.journey_reflections x WHERE x.id = hit.source_id)
    END,
    hit.created_at, hit.total, hit.j, hit.h, hit.s, hit.m, hit.r
  FROM hit;
$$;
REVOKE ALL ON FUNCTION public.reward_story(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.reward_story(text) TO authenticated;
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Little Dreamer',
  onboarding_complete boolean NOT NULL DEFAULT false,
  character_color text NOT NULL DEFAULT 'blush',
  stars integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (display_name, onboarding_complete, character_color) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own profile" ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY "People can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE TABLE public.journey_settings (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  journey_start_date date NOT NULL DEFAULT current_date,
  daily_intention text NOT NULL DEFAULT '',
  intention_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.journey_settings TO authenticated;
GRANT UPDATE (journey_start_date, daily_intention, intention_date) ON public.journey_settings TO authenticated;
GRANT ALL ON public.journey_settings TO service_role;
ALTER TABLE public.journey_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own journey settings" ON public.journey_settings FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can update their own journey settings" ON public.journey_settings FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  entry_date date NOT NULL DEFAULT current_date,
  title text NOT NULL DEFAULT '',
  content text NOT NULL,
  mood text NOT NULL DEFAULT 'calm',
  tags text[] NOT NULL DEFAULT '{}',
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_entries TO authenticated;
GRANT ALL ON public.journal_entries TO service_role;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own journal" ON public.journal_entries FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can create their own journal entries" ON public.journal_entries FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can update their own journal entries" ON public.journal_entries FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can delete their own journal entries" ON public.journal_entries FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX journal_entries_user_date_idx ON public.journal_entries (user_id, entry_date desc);

CREATE TABLE public.memories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  memory_date date NOT NULL DEFAULT current_date,
  title text NOT NULL,
  note text NOT NULL DEFAULT '',
  photo_path text,
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.memories TO authenticated;
GRANT ALL ON public.memories TO service_role;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own memories" ON public.memories FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can create their own memories" ON public.memories FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can update their own memories" ON public.memories FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can delete their own memories" ON public.memories FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX memories_user_date_idx ON public.memories (user_id, memory_date desc);
CREATE INDEX memories_user_pinned_idx ON public.memories (user_id, is_pinned);

CREATE TABLE public.habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'wellbeing',
  weekly_goal integer NOT NULL DEFAULT 3,
  color text NOT NULL DEFAULT 'sage',
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT habits_weekly_goal_range CHECK (weekly_goal BETWEEN 1 AND 7)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.habits TO authenticated;
GRANT ALL ON public.habits TO service_role;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own habits" ON public.habits FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can create their own habits" ON public.habits FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can update their own habits" ON public.habits FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can delete their own habits" ON public.habits FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX habits_user_archived_idx ON public.habits (user_id, archived);

CREATE TABLE public.habit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  habit_id uuid NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT current_date,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (habit_id, log_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.habit_logs TO authenticated;
GRANT ALL ON public.habit_logs TO service_role;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own habit logs" ON public.habit_logs FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can create their own habit logs" ON public.habit_logs FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND habit_id IN (SELECT id FROM public.habits WHERE user_id = (select auth.uid())));
CREATE POLICY "People can update their own habit logs" ON public.habit_logs FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()) AND habit_id IN (SELECT id FROM public.habits WHERE user_id = (select auth.uid())));
CREATE POLICY "People can delete their own habit logs" ON public.habit_logs FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX habit_logs_user_date_idx ON public.habit_logs (user_id, log_date desc);
CREATE INDEX habit_logs_habit_idx ON public.habit_logs (habit_id, log_date desc);

CREATE TABLE public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'learning',
  weekly_goal_minutes integer NOT NULL DEFAULT 120,
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT skills_weekly_goal_positive CHECK (weekly_goal_minutes BETWEEN 15 AND 10080)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skills TO authenticated;
GRANT ALL ON public.skills TO service_role;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own skills" ON public.skills FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can create their own skills" ON public.skills FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can update their own skills" ON public.skills FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can delete their own skills" ON public.skills FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX skills_user_archived_idx ON public.skills (user_id, archived);

CREATE TABLE public.skill_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  session_date date NOT NULL DEFAULT current_date,
  minutes integer NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT skill_sessions_minutes_range CHECK (minutes BETWEEN 1 AND 600)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skill_sessions TO authenticated;
GRANT ALL ON public.skill_sessions TO service_role;
ALTER TABLE public.skill_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own skill sessions" ON public.skill_sessions FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can create their own skill sessions" ON public.skill_sessions FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND skill_id IN (SELECT id FROM public.skills WHERE user_id = (select auth.uid())));
CREATE POLICY "People can update their own skill sessions" ON public.skill_sessions FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()) AND skill_id IN (SELECT id FROM public.skills WHERE user_id = (select auth.uid())));
CREATE POLICY "People can delete their own skill sessions" ON public.skill_sessions FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX skill_sessions_user_date_idx ON public.skill_sessions (user_id, session_date desc);
CREATE INDEX skill_sessions_skill_idx ON public.skill_sessions (skill_id, session_date desc);

CREATE TABLE public.journey_reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_index integer NOT NULL,
  prompt text NOT NULL DEFAULT '',
  reflection text NOT NULL,
  mood text NOT NULL DEFAULT 'calm',
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, day_index),
  CONSTRAINT journey_reflections_day_range CHECK (day_index BETWEEN 1 AND 365)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journey_reflections TO authenticated;
GRANT ALL ON public.journey_reflections TO service_role;
ALTER TABLE public.journey_reflections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own reflections" ON public.journey_reflections FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can create their own reflections" ON public.journey_reflections FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can update their own reflections" ON public.journey_reflections FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People can delete their own reflections" ON public.journey_reflections FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX journey_reflections_user_day_idx ON public.journey_reflections (user_id, day_index);

CREATE TABLE public.milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_index integer NOT NULL,
  title text NOT NULL,
  reflection text NOT NULL DEFAULT '',
  achieved_at timestamptz,
  UNIQUE (user_id, day_index),
  CONSTRAINT milestones_day_range CHECK (day_index BETWEEN 1 AND 365)
);
GRANT SELECT ON public.milestones TO authenticated;
GRANT UPDATE (reflection, achieved_at) ON public.milestones TO authenticated;
GRANT ALL ON public.milestones TO service_role;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own milestones" ON public.milestones FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can update their own milestones" ON public.milestones FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE INDEX milestones_user_day_idx ON public.milestones (user_id, day_index);

CREATE TABLE public.reward_catalog (
  key text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  room text NOT NULL,
  required_stars integer NOT NULL DEFAULT 0,
  icon text NOT NULL DEFAULT 'sparkles',
  is_default boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.reward_catalog TO authenticated;
GRANT ALL ON public.reward_catalog TO service_role;
ALTER TABLE public.reward_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in people can read the reward catalogue" ON public.reward_catalog FOR SELECT TO authenticated USING (true);

CREATE TABLE public.user_unlocks (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reward_key text NOT NULL REFERENCES public.reward_catalog(key) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, reward_key)
);
GRANT SELECT ON public.user_unlocks TO authenticated;
GRANT ALL ON public.user_unlocks TO service_role;
ALTER TABLE public.user_unlocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own unlocks" ON public.user_unlocks FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX user_unlocks_reward_idx ON public.user_unlocks (reward_key);

CREATE TABLE public.room_decor (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  room text NOT NULL,
  reward_key text NOT NULL REFERENCES public.reward_catalog(key) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, room, reward_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_decor TO authenticated;
GRANT ALL ON public.room_decor TO service_role;
ALTER TABLE public.room_decor ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own room decor" ON public.room_decor FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People can place unlocked decor" ON public.room_decor FOR INSERT TO authenticated WITH CHECK (
  user_id = (select auth.uid()) AND EXISTS (
    SELECT 1 FROM public.user_unlocks u WHERE u.user_id = (select auth.uid()) AND u.reward_key = room_decor.reward_key
  )
);
CREATE POLICY "People can change their own room decor" ON public.room_decor FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()) AND EXISTS (
    SELECT 1 FROM public.user_unlocks u WHERE u.user_id = (select auth.uid()) AND u.reward_key = room_decor.reward_key
  ));
CREATE POLICY "People can remove their own room decor" ON public.room_decor FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX room_decor_user_room_idx ON public.room_decor (user_id, room);
CREATE INDEX room_decor_reward_idx ON public.room_decor (reward_key);

CREATE TABLE public.progress_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source_type text NOT NULL,
  source_id uuid NOT NULL,
  points integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, source_type, source_id)
);
GRANT SELECT ON public.progress_events TO authenticated;
GRANT ALL ON public.progress_events TO service_role;
ALTER TABLE public.progress_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People can read their own progress events" ON public.progress_events FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX progress_events_user_date_idx ON public.progress_events (user_id, created_at desc);

INSERT INTO public.reward_catalog (key, name, description, category, room, required_stars, icon, is_default, sort_order) VALUES
  ('little-bed', 'Cloud-soft bed', 'A cozy place for slow mornings and proper rest.', 'furniture', 'bedroom', 0, 'bed', true, 1),
  ('little-desk', 'Curiosity desk', 'A small wooden desk for learning and making.', 'furniture', 'study', 0, 'book', true, 2),
  ('little-table', 'Kitchen table', 'A round table for warm drinks and tiny ideas.', 'furniture', 'kitchen', 0, 'cup', true, 3),
  ('garden-patch', 'First garden patch', 'A little soil bed waiting for something green.', 'garden', 'garden', 0, 'sprout', true, 4),
  ('memory-frame', 'First memory frame', 'An empty frame for a moment worth keeping.', 'decor', 'memory', 0, 'image', true, 5),
  ('bookshelf', 'Storybook shelf', 'A full shelf for every new thing you learn.', 'furniture', 'study', 10, 'library', false, 10),
  ('reading-lamp', 'Firefly reading lamp', 'A warm pool of light for evening chapters.', 'decor', 'study', 20, 'lamp', false, 11),
  ('window-plant', 'Window fern', 'A soft green friend for the study window.', 'plant', 'study', 30, 'leaf', false, 12),
  ('star-mobile', 'Paper star mobile', 'Tiny stars that turn slowly above the bed.', 'decor', 'bedroom', 40, 'star', false, 20),
  ('lavender-pillow', 'Lavender pillow', 'An extra-soft pillow in a gentle lavender shade.', 'decor', 'bedroom', 55, 'moon', false, 21),
  ('tea-shelf', 'Little tea shelf', 'A shelf of tiny tins for quiet kitchen rituals.', 'furniture', 'kitchen', 70, 'coffee', false, 30),
  ('hanging-herbs', 'Hanging herbs', 'Sage and mint drying gently by the window.', 'plant', 'kitchen', 85, 'herb', false, 31),
  ('rose-trellis', 'Blush rose trellis', 'A climbing rose for the garden fence.', 'plant', 'garden', 100, 'flower', false, 40),
  ('butterfly-house', 'Butterfly house', 'A tiny shelter for very important little guests.', 'garden', 'garden', 125, 'butterfly', false, 41),
  ('garden-lantern', 'Garden lantern', 'A warm lantern for twilight in the garden.', 'decor', 'garden', 150, 'lamp', false, 42),
  ('memory-garland', 'Memory garland', 'A string of little frames for your favorite moments.', 'decor', 'memory', 175, 'images', false, 50),
  ('golden-frame', 'Golden memory frame', 'A warm frame for a truly treasured memory.', 'decor', 'memory', 210, 'frame', false, 51),
  ('artist-easel', 'Tiny artist easel', 'A place for bold colors and unfinished ideas.', 'furniture', 'study', 240, 'palette', false, 60),
  ('window-seat', 'Window reading seat', 'A soft seat for doing absolutely nothing for a while.', 'furniture', 'bedroom', 280, 'armchair', false, 61),
  ('star-hairclip', 'Star hairclip', 'A small golden star for your little character.', 'accessory', 'character', 320, 'star', false, 70),
  ('sage-satchel', 'Sage satchel', 'A tiny bag for collecting ideas and interesting stones.', 'accessory', 'character', 365, 'backpack', false, 71);

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_touch_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER journal_entries_touch_updated_at BEFORE UPDATE ON public.journal_entries FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER memories_touch_updated_at BEFORE UPDATE ON public.memories FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER habits_touch_updated_at BEFORE UPDATE ON public.habits FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER skills_touch_updated_at BEFORE UPDATE ON public.skills FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NULLIF(left(NEW.raw_user_meta_data ->> 'display_name', 60), ''), NULLIF(left(NEW.raw_user_meta_data ->> 'full_name', 60), ''), NULLIF(left(NEW.raw_user_meta_data ->> 'name', 60), ''), 'Little Dreamer'))
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.journey_settings (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.milestones (user_id, day_index, title) VALUES
    (NEW.id, 7, 'Seven little steps'),
    (NEW.id, 30, 'A month of growing'),
    (NEW.id, 100, 'One hundred bright moments'),
    (NEW.id, 365, 'A full little world')
  ON CONFLICT (user_id, day_index) DO NOTHING;

  INSERT INTO public.user_unlocks (user_id, reward_key)
  SELECT NEW.id, key FROM public.reward_catalog WHERE required_stars = 0
  ON CONFLICT (user_id, reward_key) DO NOTHING;

  INSERT INTO public.room_decor (user_id, room, reward_key)
  SELECT NEW.id, room, key FROM public.reward_catalog WHERE is_default = true
  ON CONFLICT (user_id, room, reward_key) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.award_progress(p_source_type text, p_source_id uuid)
RETURNS TABLE (total_stars integer, newly_unlocked text[])
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_points integer;
  v_event_id uuid;
  v_source uuid := p_source_id;
  v_total integer;
  v_unlocked text[];
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_source_type = 'journal' THEN
    IF NOT EXISTS (SELECT 1 FROM public.journal_entries WHERE id = p_source_id AND user_id = v_user) THEN RAISE EXCEPTION 'Progress source not found'; END IF;
    v_points := 5;
  ELSIF p_source_type = 'habit' THEN
    -- One award per habit per day, so undoing and redoing a check-in never earns twice.
    SELECT md5(habit_id::text || log_date::text)::uuid INTO v_source FROM public.habit_logs WHERE id = p_source_id AND user_id = v_user;
    IF v_source IS NULL THEN RAISE EXCEPTION 'Progress source not found'; END IF;
    v_points := 3;
  ELSIF p_source_type = 'skill' THEN
    IF NOT EXISTS (SELECT 1 FROM public.skill_sessions WHERE id = p_source_id AND user_id = v_user) THEN RAISE EXCEPTION 'Progress source not found'; END IF;
    v_points := 4;
  ELSIF p_source_type = 'memory' THEN
    IF NOT EXISTS (SELECT 1 FROM public.memories WHERE id = p_source_id AND user_id = v_user) THEN RAISE EXCEPTION 'Progress source not found'; END IF;
    v_points := 3;
  ELSIF p_source_type = 'reflection' THEN
    IF NOT EXISTS (SELECT 1 FROM public.journey_reflections WHERE id = p_source_id AND user_id = v_user) THEN RAISE EXCEPTION 'Progress source not found'; END IF;
    v_points := 4;
  ELSE
    RAISE EXCEPTION 'Invalid progress source';
  END IF;

  INSERT INTO public.progress_events (user_id, source_type, source_id, points)
  VALUES (v_user, p_source_type, v_source, v_points)
  ON CONFLICT (user_id, source_type, source_id) DO NOTHING
  RETURNING id INTO v_event_id;

  IF v_event_id IS NULL THEN
    SELECT stars INTO v_total FROM public.profiles WHERE id = v_user;
    RETURN QUERY SELECT v_total, ARRAY[]::text[];
    RETURN;
  END IF;

  UPDATE public.profiles SET stars = stars + v_points WHERE id = v_user RETURNING stars INTO v_total;

  WITH inserted AS (
    INSERT INTO public.user_unlocks (user_id, reward_key)
    SELECT v_user, key FROM public.reward_catalog WHERE required_stars <= v_total
    ON CONFLICT (user_id, reward_key) DO NOTHING
    RETURNING reward_key
  )
  SELECT COALESCE(array_agg(reward_key), ARRAY[]::text[]) INTO v_unlocked FROM inserted;

  RETURN QUERY SELECT v_total, v_unlocked;
END;
$$;
REVOKE ALL ON FUNCTION public.award_progress(text, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.award_progress(text, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE POLICY "People can read their own world photos" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'world-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text
);
CREATE POLICY "People can upload their own world photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'world-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text
);
CREATE POLICY "People can update their own world photos" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'world-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text)
  WITH CHECK (bucket_id = 'world-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "People can delete their own world photos" ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'world-photos' AND (storage.foldername(name))[1] = (select auth.uid())::text
);
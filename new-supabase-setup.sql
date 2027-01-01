-- Project 365: run this ONCE in the SQL Editor of a NEW, EMPTY Supabase project.
-- Do not run it on the database that Lovable already manages.
begin;
-- New tables get no access by default; each section below grants exactly what the app needs.
alter default privileges in schema public revoke all on tables from anon, authenticated;
insert into storage.buckets (id, name, public) values ('world-photos', 'world-photos', false) on conflict (id) do nothing;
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
);INSERT INTO public.reward_catalog (key, name, description, category, room, required_stars, icon, is_default, sort_order) VALUES
  ('heart-cushion', 'Heart cushion', 'A plump little heart to hug at the end of the day.', 'decor', 'bedroom', 5, 'heart', false, 6),
  ('floor-cushion', 'Butter floor cushion', 'A big squashy cushion for reading by the shelves.', 'decor', 'study', 15, 'cushion', false, 10),
  ('knitted-throw', 'Knitted throw', 'A warm striped blanket with a soft fringe.', 'decor', 'bedroom', 25, 'blanket', false, 19),
  ('plush-bunny', 'Plush bunny', 'A floppy-eared friend who keeps the bed warm.', 'decor', 'bedroom', 50, 'bunny', false, 20),
  ('cushioned-stool', 'Cushioned stool', 'A wooden stool with a rosy tufted cushion.', 'furniture', 'kitchen', 60, 'stool', false, 29),
  ('honey-candle', 'Honey candle', 'A small golden flame that smells of summer.', 'decor', 'kitchen', 90, 'candle', false, 32),
  ('picnic-blanket', 'Picnic blanket and cushion', 'A checked blanket and a cushion for slow afternoons.', 'garden', 'garden', 115, 'blanket', false, 40),
  ('velvet-pouf', 'Velvet pouf', 'A soft round seat for looking at old memories.', 'furniture', 'memory', 140, 'pouf', false, 49),
  ('fairy-lights', 'Fairy lights', 'A string of tiny lights along the bedroom ceiling.', 'decor', 'bedroom', 195, 'lights', false, 22)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.user_unlocks (user_id, reward_key)
SELECT p.id, r.key FROM public.profiles p JOIN public.reward_catalog r ON r.required_stars <= p.stars
ON CONFLICT (user_id, reward_key) DO NOTHING;ALTER TABLE public.profiles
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
commit;

 
-- Weekly weekday schedules for the habit and skill plans.
ALTER TABLE public.habits
  ADD COLUMN scheduled_days smallint[] NOT NULL DEFAULT ARRAY[1,3,5]::smallint[];
ALTER TABLE public.skills
  ADD COLUMN scheduled_days smallint[] NOT NULL DEFAULT ARRAY[1,3,5]::smallint[];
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

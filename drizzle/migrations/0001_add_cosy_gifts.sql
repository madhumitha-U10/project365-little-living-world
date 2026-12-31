INSERT INTO public.reward_catalog (key, name, description, category, room, required_stars, icon, is_default, sort_order) VALUES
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
ON CONFLICT (user_id, reward_key) DO NOTHING;
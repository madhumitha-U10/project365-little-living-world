# PROJECT 365: implementation status

## Implemented in this working copy
- Journal editor offers Blank, Gratitude, Daily Highlights, Learning and Memory templates; answers are stored as structured sections and composed into searchable journal content.
- Journal pages support a cover photo plus up to five additional photos; additional photos appear in the scrapbook timeline and are removed when the journal page is deleted.
- Growth has a selectable skill shelf (AWS, Cloud, DevOps, AI, Programming, Communication and Creativity), and users can add suggested subskills under a parent skill.
- Skill track and parent metadata are saved through the authenticated skill-save function.
- Rewards are interactive: opening a reward shows its exact unlock activity (through the existing `reward_story` database function) or a suggested next-step plan with matching dollhouse reward illustrations.
- Monthly goals and missions can be created, tracked, revisited and deleted by month; no missions are preselected.
- Weekly and monthly reminder preferences can be saved. The app checks for due in-app recap notices when the signed-in shell opens and lets the user mark notices as read.
- Weekly/monthly Look Back reports can be exported as PDF using the saved journal, habit, skill, memory and reflection data.
- Dollhouse geometry and furniture artwork are unchanged. The existing doll has a gentle movement animation, and the outdoor sky atmosphere changes across morning, afternoon, evening and night.

## Added on 31 Dec 2026
- Skill milestones, and a certificate and project gallery (web links and images).
- Monthly mystery postcards, with symbol meanings revealed after 365 days (meanings live in `src/lib/postcards.ts`).
- Voice typing in the journal and reflections, in browsers that support speech recognition.
- Fixed: the habit and skill forms referenced undefined variables, so "Add a habit" crashed.

## Still requires integration or further implementation
- Scheduled device push notifications (needs a push service, keys and a scheduler). Reminders are in-app notices.
- Writing correction assistance beyond the browser's own spell check.
- A check against the live Lovable database, and production deployment.

## Safety and project constraints
- Do not edit Drizzle/Supabase migrations directly; Lovable manages database schema changes.
- Keep all user data protected by authenticated server functions and row-level security.
- Stars and unlocks must continue to change only through the database `award_progress` function.
- Keep the current dollhouse SVG, room geometry, layout, furniture and colours unchanged.

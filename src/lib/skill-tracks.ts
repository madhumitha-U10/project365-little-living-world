import type { Skill, SkillEvidence, SkillMilestone, SkillSession } from "./queries";
import { getWeekDateKeys } from "./growth";
import { parseLocalDate } from "./journey";

/** Main skills offered on the shelf. Nothing is added to an account until the person picks it. */
export const SKILL_TRACKS = [
  { key: "aws", name: "AWS", category: "learning", subskills: ["IAM and security", "EC2 and networking", "S3 and storage", "Lambda and serverless", "Databases on AWS", "CloudWatch", "Certification practice"] },
  { key: "cloud", name: "Cloud", category: "learning", subskills: ["Cloud foundations", "Networking", "Architecture", "Security", "Cost awareness", "Reliability"] },
  { key: "devops", name: "DevOps", category: "learning", subskills: ["Linux", "Git", "CI/CD", "Docker", "Kubernetes", "Terraform", "Monitoring"] },
  { key: "ai", name: "AI", category: "learning", subskills: ["Machine learning basics", "Prompt writing", "Working with data", "Deep learning", "Building AI apps", "Responsible AI"] },
  { key: "programming", name: "Programming", category: "learning", subskills: ["Python", "JavaScript", "Data structures", "Algorithms", "SQL", "Testing", "Clean code"] },
  { key: "communication", name: "Communication", category: "personal", subskills: ["Writing", "Public speaking", "Listening", "Presenting", "Interviews", "English fluency"] },
  { key: "creativity", name: "Creativity", category: "creativity", subskills: ["Drawing", "Photography", "Creative writing", "Design", "Music", "Craft"] },
] as const;
export type TrackKey = (typeof SKILL_TRACKS)[number]["key"];
export const TRACK_KEYS = SKILL_TRACKS.map((track) => track.key) as [TrackKey, ...TrackKey[]];

export interface SkillTree {
  main: Skill;
  children: Skill[];
  ids: ReadonlySet<string>;
}

/** Active main skills with their active subskills; a resting main skill takes its subskills with it. */
export function buildSkillTrees(skills: Skill[]): SkillTree[] {
  const active = skills.filter((skill) => !skill.archived);
  return active
    .filter((skill) => !skill.parent_id)
    .map((main) => {
      const children = active.filter((skill) => skill.parent_id === main.id);
      const ids = new Set([main.id, ...skills.filter((skill) => skill.parent_id === main.id).map((skill) => skill.id)]);
      return { main, children, ids };
    });
}

/** Everything a session can be logged to, with subskills named after their main skill. */
export function skillOptions(skills: Skill[]): { key: string; label: string }[] {
  return buildSkillTrees(skills).flatMap(({ main, children }) => [
    { key: main.id, label: main.name },
    ...children.map((child) => ({ key: child.id, label: `${main.name}: ${child.name}` })),
  ]);
}

export function skillProgress(
  ids: ReadonlySet<string>,
  data: { skillSessions: SkillSession[]; skillMilestones: SkillMilestone[]; skillEvidence: SkillEvidence[] },
  now: Date,
) {
  const week = new Set(getWeekDateKeys(now));
  const sessions = data.skillSessions.filter((row) => ids.has(row.skill_id));
  const milestones = data.skillMilestones.filter((row) => ids.has(row.skill_id));
  const evidence = data.skillEvidence.filter((row) => ids.has(row.skill_id));
  const sum = (rows: SkillSession[]) => rows.reduce((total, row) => total + row.minutes, 0);
  return {
    sessions, milestones, evidence,
    minutes: sum(sessions),
    weekMinutes: sum(sessions.filter((row) => week.has(row.session_date))),
    done: milestones.filter((row) => row.done_on).length,
  };
}

/** Minutes for each of the last `count` weeks, oldest first, split by the given groups. */
export function weeklyMinutes(
  sessions: SkillSession[],
  groups: { key: string; ids: ReadonlySet<string> }[],
  now: Date,
  count = 12,
): Record<string, number | string>[] {
  return Array.from({ length: count }, (_, index) => {
    const reference = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (count - 1 - index) * 7);
    const days = getWeekDateKeys(reference);
    const inWeek = new Set(days);
    const start = parseLocalDate(days[0] ?? "");
    const row: Record<string, number | string> = { label: start.toLocaleDateString("en", { month: "short", day: "numeric" }) };
    for (const group of groups) {
      row[group.key] = sessions
        .filter((session) => inWeek.has(session.session_date) && group.ids.has(session.skill_id))
        .reduce((total, session) => total + session.minutes, 0);
    }
    return row;
  });
}

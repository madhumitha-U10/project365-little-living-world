import { describe, expect, it } from "vitest";
import { getBestStreak, getCurrentRun, getWeekCount } from "@/lib/growth";
import { getPeriodDays, summarise } from "@/lib/insights";
import { filterJournal } from "@/lib/journal";
import { getDateForJourneyDay, getRawJourneyDay, parseLocalDate, toDateKey } from "@/lib/journey";
import { buildWorldState, type WorldInput } from "@/lib/world";

const empty: WorldInput = {
  profile: { stars: 0, character_color: "sage" },
  decor: [], journal: [], memories: [], habitLogs: [], skillSessions: [], reflections: [],
};

describe("journey days", () => {
  it("counts from the chosen start date, across a year boundary", () => {
    expect(getRawJourneyDay("2026-12-29", parseLocalDate("2026-12-29"))).toBe(1);
    expect(getRawJourneyDay("2026-12-29", parseLocalDate("2027-01-01"))).toBe(4);
    expect(toDateKey(getDateForJourneyDay("2026-12-29", 365))).toBe("2027-12-28");
  });
});

describe("gentle streaks", () => {
  it("does not break today's run while the day is unfinished", () => {
    expect(getCurrentRun(["2026-12-27", "2026-12-28"], "2026-12-29")).toBe(2);
    expect(getCurrentRun(["2026-12-27", "2026-12-28", "2026-12-29"], "2026-12-29")).toBe(3);
  });
  it("keeps the best run after a missed day", () => {
    expect(getBestStreak(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-06"])).toBe(3);
  });
  it("counts a week from Monday to Sunday", () => {
    expect(getWeekCount(["2026-12-27", "2026-12-28", "2027-01-03", "2027-01-04"], parseLocalDate("2026-12-29"))).toBe(2);
  });
});

describe("the world follows real progress", () => {
  it("starts empty and grows only with what was recorded", () => {
    const noon = new Date(2026, 11, 29, 12);
    expect(buildWorldState(empty, "2026-12-29", noon)).toMatchObject({ books: 0, blooms: 0, frames: 0, characterRoom: "study" });
    const created_at = new Date(2026, 11, 29, 11).toISOString();
    const grown = buildWorldState({ ...empty, habitLogs: [{ log_date: "2026-12-29", created_at }], memories: [] }, "2026-12-29", noon);
    expect(grown).toMatchObject({ blooms: 1, cups: 1, characterRoom: "garden" });
  });
  it("sends the doll to bed at night when nothing happened today", () => {
    expect(buildWorldState(empty, "2026-12-29", new Date(2026, 11, 29, 22)).characterRoom).toBe("bedroom");
  });
  it("shows only decor that is switched on", () => {
    const state = buildWorldState({ ...empty, decor: [{ reward_key: "bookshelf", is_active: true }, { reward_key: "reading-lamp", is_active: false }] }, "2026-12-29");
    expect([...state.decor]).toEqual(["bookshelf"]);
  });
});

describe("looking back", () => {
  it("covers full weeks and months", () => {
    expect(getPeriodDays("week", parseLocalDate("2026-12-29"))[0]).toBe("2026-12-28");
    expect(getPeriodDays("month", parseLocalDate("2028-02-10"))).toHaveLength(29);
  });
  it("adds up only the sessions inside the period", () => {
    const session = { id: "1", user_id: "u", skill_id: "s", note: "", created_at: "", minutes: 20 };
    const summary = summarise({ habits: [], habitLogs: [], skills: [], journal: [], memories: [], reflections: [], skillSessions: [{ ...session, session_date: "2026-12-28" }, { ...session, session_date: "2026-12-29" }, { ...session, session_date: "2026-12-27" }] }, "week", parseLocalDate("2026-12-29"));
    expect(summary.totals).toMatchObject({ minutes: 40, activeDays: 2 });
  });
});

describe("journal search", () => {
  const pages = [
    { title: "Rain", content: "Read by the window", tags: ["reading"], mood: "calm", entry_date: "2026-12-28" },
    { title: "Walk", content: "Cold and bright", tags: ["outside"], mood: "joyful", entry_date: "2026-12-29" },
  ];
  it("matches words in any part of a page and combines filters", () => {
    expect(filterJournal(pages, { q: "window RAIN" }).map((page) => page.title)).toEqual(["Rain"]);
    expect(filterJournal(pages, { q: "cold", mood: "calm" })).toEqual([]);
    expect(filterJournal(pages, { tag: "outside", date: "2026-12-29" })).toHaveLength(1);
  });
});

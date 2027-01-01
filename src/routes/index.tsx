import { createFileRoute, Link } from "@tanstack/react-router";
import { Wordmark } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Dollhouse } from "@/components/world/dollhouse";
import { useSessionUser } from "@/hooks/use-session-user";
import { SAMPLE_WORLD } from "@/lib/world";

const title = "Project 365 — A Gift to My Future Self";
const description = "A gentle scrapbook for your skills, habits, memories and everyday growth.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const user = useSessionUser();
  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Wordmark />
        {user ? <Button asChild variant="outline"><Link to="/home">Open my journal</Link></Button> : <Button asChild variant="outline"><Link to="/auth">Sign in</Link></Button>}
      </header>
      <main>
        <section className="mx-auto max-w-4xl px-4 pt-8 pb-8 text-center sm:px-6 sm:pt-12">
          <p className="eyebrow mb-4">A softer way to show up for yourself</p>
          <h1 className="display-title text-[2.7rem] leading-[1.02] text-balance sm:text-7xl">A little progress. A lovely life in the making.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-pretty text-ink-soft">A private scrapbook for the skills you practise, the routines you tend, the memories you keep and the person you are becoming. No perfect streaks needed.</p>
          <Button asChild size="lg" className="mt-7 h-12 rounded-full px-8 text-base"><Link to={user ? "/home" : "/auth"}>{user ? "Continue my year" : "Begin Project 365"}</Link></Button>
        </section>
        <section aria-label="Your little illustrated companion" className="relative mx-auto max-w-5xl px-3 sm:px-6">
          <div className="overflow-hidden rounded-[2rem] border border-border shadow-lift"><Dollhouse world={SAMPLE_WORLD} night={false} /></div>
        </section>
        <section className="mx-auto grid max-w-5xl gap-8 px-6 py-16 sm:grid-cols-3">
          {[
            ["My Journal", "One gentle page a day, with photos, thoughts and little memories."],
            ["My Growth", "Track skills and flexible routines without turning life into a race."],
            ["My Keepsakes", "Save meaningful moments and look back through monthly scrapbook reports."],
          ].map(([heading, line]) => (
            <div key={heading} className="storybook-card rounded-3xl p-6"><h2 className="display-title text-2xl">{heading}</h2><p className="mt-2 text-ink-soft">{line}</p></div>
          ))}
        </section>
        <p className="mx-auto max-w-2xl px-6 pb-20 text-center font-display text-2xl leading-snug text-balance">Your pace is allowed to be your own. Every small page counts.</p>
      </main>
    </div>
  );
}

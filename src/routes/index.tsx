import { createFileRoute, Link } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { useState } from "react";
import { Wordmark } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Dollhouse } from "@/components/world/dollhouse";
import { useSessionUser } from "@/hooks/use-session-user";
import { SAMPLE_WORLD } from "@/lib/world";

const title = "Project 365: My Little Living World";
const description = "Learn something. Create something. Grow your little world. A gentle growth journal where everyday progress brings an illustrated dollhouse to life.";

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
  const [night, setNight] = useState(false);
  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Wordmark />
        {user ? <Button asChild variant="outline"><Link to="/home">Enter your world</Link></Button> : <Button asChild variant="outline"><Link to="/auth">Sign in</Link></Button>}
      </header>
      <main>
        <section className="mx-auto max-w-4xl px-4 pt-6 pb-10 text-center sm:px-6 sm:pt-10">
          <h1 className="display-title text-[2.7rem] leading-[1.02] text-balance sm:text-7xl">Learn something. Create something. Grow your little world.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-pretty text-ink-soft">Write a page, tend a habit, keep a memory. Each small thing you do adds a book, a flower or a frame to a house that is only yours.</p>
          <Button asChild size="lg" className="mt-7 h-12 rounded-full px-8 text-base"><Link to={user ? "/home" : "/auth"}>{user ? "Enter your world" : "Begin your little world"}</Link></Button>
        </section>
        <section aria-label="A look at a well-loved world" className="relative mx-auto max-w-6xl px-3 sm:px-6">
          <div className="overflow-hidden rounded-[2rem] border border-border shadow-lift"><Dollhouse world={SAMPLE_WORLD} night={night} /></div>
          <div className="mt-4 flex items-center justify-center gap-3 text-sm text-ink-soft">
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => setNight(!night)}>{night ? <Sun /> : <Moon />}{night ? "Open the curtains" : "Light the lamps"}</Button>
          </div>
        </section>
        <section className="mx-auto grid max-w-5xl gap-10 px-6 py-20 sm:grid-cols-3">
          {[
            ["Books for what you learn", "Journal pages and practice sessions fill the study shelves."],
            ["Flowers for what you tend", "Every habit check-in brings something up in the garden."],
            ["Frames for what you keep", "The moments you save hang on the memory wall upstairs."],
          ].map(([heading, line]) => (
            <div key={heading}><h2 className="display-title text-2xl">{heading}</h2><p className="mt-2 text-ink-soft">{line}</p></div>
          ))}
        </section>
        <p className="mx-auto max-w-2xl px-6 pb-20 text-center font-display text-2xl leading-snug text-balance">Miss a day and nothing wilts. Your world simply waits, with a light on.</p>
      </main>
    </div>
  );
}

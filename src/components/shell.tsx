import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { BookHeart, ChartSpline, Home, Images, LogOut, Milestone, Settings, Sprout, Star, UserRound, Mail, ClipboardList } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { profileQueryOptions } from "@/lib/queries";

const NAV = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/journal", label: "Journal", icon: BookHeart },
  { to: "/growth", label: "Tasks", icon: Sprout },
  { to: "/monthly-todo", label: "Monthly To-do", icon: ClipboardList },
  { to: "/memories", label: "Memories", icon: Images },
  { to: "/journey", label: "365 Journey", icon: Milestone },
] as const;

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <path d="M3 15L16 3l13 12" fill="none" stroke="var(--rose)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 15v14h18V15l-9-8Z" fill="var(--butter)" /><path d="M16 26c-9-6-4-11 0-6.500c4-4.500 9 .5 0 6.500Z" fill="var(--blush-deep)" />
      </svg>
      <span className="display-title text-lg leading-none whitespace-nowrap">Project 365</span>
    </span>
  );
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };
}

export function Shell({ children }: { children: ReactNode }) {
  const { data: profile } = useSuspenseQuery(profileQueryOptions());
  const signOut = useSignOut();
  useEffect(() => {
    let active = true;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
    void (async () => {
      const { error } = await supabase.rpc("check_my_notices", { p_timezone: timezone });
      if (error || !active) return;
      const { data: notices, error: readError } = await supabase.from("notices").select("*").is("read_at", null).order("created_at", { ascending: false }).limit(2);
      if (readError || !active) return;
      notices?.forEach((notice) => toast(notice.title, {
        description: notice.body,
        duration: 9000,
        action: { label: "Mark read", onClick: () => { void supabase.from("notices").update({ read_at: new Date().toISOString() }).eq("id", notice.id); } },
      }));
    })();
    return () => { active = false; };
  }, [profile.id]);
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:bg-card focus:p-3">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/home" aria-label="Project 365, home" className="rounded-lg focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"><Wordmark /></Link>
          <nav aria-label="Main" className="hidden gap-1 md:flex">
            {NAV.map(({ to, label }) => (
              <Link key={to} to={to} className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden" activeProps={{ className: "bg-sage text-foreground hover:bg-sage" }}>{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <Link to="/rewards" aria-label={`${profile.stars} stars, open rewards`} className="flex h-10 items-center gap-1.5 rounded-full bg-butter px-3.5 text-sm font-semibold tabular-nums transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden">
              <Star className="size-4 fill-butter-deep text-butter-deep" aria-hidden="true" />{profile.stars}
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label="Your menu"><UserRound /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="truncate">{profile.display_name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link to="/reflections"><ChartSpline />Look back</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/rewards"><Star />Rewards</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/scrapbook"><Mail />Postcards</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/settings"><Settings />Settings</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => void signOut()}><LogOut />Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main id="main" className="mobile-safe-bottom mx-auto max-w-7xl px-4 pt-6 sm:px-6 md:pb-20 md:pt-8">{children}</main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid grid-cols-6">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-medium text-ink-soft focus-visible:bg-muted focus-visible:outline-hidden" activeProps={{ className: "text-sage-deep [&_svg]:fill-sage" }}>
              <Icon className="size-5" aria-hidden="true" />{label === "365 Journey" ? "Journey" : label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

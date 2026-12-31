import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Field } from "@/components/shared/bits";
import { Wordmark } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dollhouse } from "@/components/world/dollhouse";
import { useSessionUser } from "@/hooks/use-session-user";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { SAMPLE_WORLD } from "@/lib/world";

const title = "Sign in | Project 365";
const description = "Sign in or create an account to open your little living world.";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description }, { name: "robots", content: "noindex" },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";
const COPY: Record<Mode, { title: string; line: string; button: string }> = {
  signin: { title: "Welcome home", line: "Your little world has kept a light on.", button: "Sign in" },
  signup: { title: "Begin your little world", line: "A house, a garden and a doll are waiting.", button: "Create account" },
  forgot: { title: "Find your key", line: "We'll email you a link to choose a new password.", button: "Send the link" },
};

function explain(message: string): string {
  if (/invalid login/i.test(message)) return "That email and password don't match. Please try again.";
  if (/not confirmed/i.test(message)) return "Please open the confirmation link in your email first.";
  if (/weak|pwned|at least|characters/i.test(message)) return "Please choose a longer, less common password.";
  if (/rate|too many|seconds/i.test(message)) return "That was a few tries in a row. Please wait a minute and try again.";
  return "That didn't work. Please check your details and try again.";
}

function AuthPage() {
  const user = useSessionUser();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  // Google and Lovable sign-in only work on Lovable hosting, so they are hidden on a local computer.
  const [local, setLocal] = useState(false);
  useEffect(() => setLocal(["localhost", "127.0.0.1"].includes(window.location.hostname)), []);

  if (user) return <Navigate to="/home" replace />;

  const switchTo = (next: Mode) => { setMode(next); setError(""); setSent(""); };

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    const origin = window.location.origin;
    if (mode === "forgot") {
      const { error: failure } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/reset-password` });
      if (failure) setError(explain(failure.message));
      else setSent(`If ${email} has an account, a reset link is on its way.`);
    } else if (mode === "signup") {
      const { data, error: failure } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/auth`, data: { display_name: name.trim() } } });
      if (failure) setError(explain(failure.message));
      else if (!data.session) setSent(`Almost there. Open the link we sent to ${email} to unlock your front door.`);
    } else {
      const { error: failure } = await supabase.auth.signInWithPassword({ email, password });
      if (failure) setError(explain(failure.message));
    }
    setBusy(false);
  }

  async function social(provider: "google" | "lovable") {
    setBusy(true); setError("");
    try {
      if (provider === "google") {
        // Use Supabase OAuth directly on Vercel; the Lovable OAuth broker is only
        // available when the app is hosted on Lovable.
        const { error: failure } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/auth` },
        });
        if (failure) setError(explain(failure.message));
        else return;
      } else {
        const result = await lovable.auth.signInWithOAuth("lovable", { redirect_uri: `${window.location.origin}/auth` });
        if (result.error) setError("That sign-in didn't finish. Please try again.");
        if (result.redirected) return;
      }
    } catch {
      setError("That sign-in didn't finish. Please try again.");
    }
    setBusy(false);
  }

  const copy = COPY[mode];
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block"><Dollhouse stacked night world={SAMPLE_WORLD} className="absolute inset-0 h-full [&]:w-full" /></div>
      <main className="flex flex-col px-5 py-6 sm:px-12">
        <Link to="/" aria-label="Project 365, start page" className="self-start"><Wordmark /></Link>
        <div className="mx-auto my-auto w-full max-w-sm py-10">
          <h1 className="display-title text-4xl">{copy.title}</h1>
          <p className="mt-2 text-ink-soft">{copy.line}</p>
          {sent ? (
            <div role="status" className="mt-8 rounded-2xl bg-sage/60 p-5"><p>{sent}</p><Button variant="link" className="mt-2 h-auto p-0 text-foreground underline" onClick={() => switchTo("signin")}>Back to sign in</Button></div>
          ) : (
            <>
              {mode !== "forgot" && !local && (
                <div className="mt-8 space-y-3">
                  <Button type="button" variant="outline" disabled={busy} onClick={() => void social("google")} className="h-11 w-full gap-2.5 border-[#747775] bg-[#FFFFFF] font-google text-sm font-medium text-[#1F1F1F] hover:bg-[#F8F8F8] hover:text-[#1F1F1F]">
                    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" /><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" /><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" /><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" /></svg>
                    Continue with Google
                  </Button>
                  <Button type="button" variant="outline" disabled={busy} onClick={() => void social("lovable")} className="h-11 w-full gap-2.5"><LovableMark className="size-[18px]" />Continue with Lovable</Button>
                  <div className="flex items-center gap-3 pt-2 text-sm text-ink-soft"><span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" /></div>
                </div>
              )}
              <form onSubmit={(event) => void submit(event)} className="mt-6 space-y-4">
                {mode === "signup" && <Field label="What should we call you?">{(id) => <Input id={id} required maxLength={60} autoComplete="given-name" value={name} onChange={(event) => setName(event.target.value)} />}</Field>}
                <Field label="Email">{(id) => <Input id={id} type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />}</Field>
                {mode !== "forgot" && <Field label="Password" {...(mode === "signup" ? { hint: "At least 8 characters." } : {})}>{(id) => <Input id={id} type="password" required minLength={mode === "signup" ? 8 : 1} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} />}</Field>}
                {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
                <Button type="submit" size="lg" className="h-11 w-full" disabled={busy}>{busy ? "One moment…" : copy.button}</Button>
              </form>
              <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
                <button type="button" className="min-h-9 underline underline-offset-4" onClick={() => switchTo(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? "Create an account" : "I already have an account"}</button>
                {mode === "signin" && <button type="button" className="min-h-9 text-ink-soft underline underline-offset-4" onClick={() => switchTo("forgot")}>Forgot password?</button>}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

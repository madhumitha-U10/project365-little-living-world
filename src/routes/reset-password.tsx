import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Field } from "@/components/shared/bits";
import { Wordmark } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

const title = "Choose a new password | Project 365";
const description = "Set a new password for your little living world.";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description }, { name: "robots", content: "noindex" },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "expired">("checking");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const recovery = window.location.hash.includes("type=recovery");
    // getSession waits for the client to finish reading the link.
    void supabase.auth.getSession().then(({ data }) => setState(data.session || recovery ? "ready" : "expired"));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    const { error: failure } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failure) return setError("That password could not be saved. Try a longer, less common one, or ask for a new link.");
    await navigate({ to: "/home", replace: true });
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col px-5 py-6">
      <Link to="/" aria-label="Project 365, start page"><Wordmark /></Link>
      <div className="my-auto py-10">
        <h1 className="display-title text-4xl">Choose a new password</h1>
        {state === "checking" && <p role="status" className="mt-4 text-ink-soft">Checking your link…</p>}
        {state === "expired" && <><p className="mt-4 text-ink-soft">This link has expired or was already used. Ask for a fresh one from the sign-in page.</p><Button asChild className="mt-6"><Link to="/auth">Go to sign in</Link></Button></>}
        {state === "ready" && (
          <form onSubmit={(event) => void submit(event)} className="mt-6 space-y-4">
            <Field label="New password" hint="At least 8 characters.">{(id) => <Input id={id} type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />}</Field>
            {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
            <Button type="submit" className="h-11 w-full" disabled={busy}>{busy ? "Saving…" : "Save and go home"}</Button>
          </form>
        )}
      </div>
    </main>
  );
}

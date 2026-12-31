import { queryOptions, useQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const sessionUserQueryOptions = () =>
  queryOptions({
    queryKey: ["session-user"],
    queryFn: async () => {
      const { data: local } = await supabase.auth.getSession();
      if (!local.session) return null;
      // Ask the server too: a leftover session it rejects must count as signed out,
      // or the sign-in page and the protected pages would redirect to each other forever.
      const { data } = await supabase.auth.getUser();
      return data.user ? { id: data.user.id, email: data.user.email ?? "" } : null;
    },
  });

/** Who is signed in, for display only. Undefined until the browser has checked. */
export function useSessionUser() {
  const hydrated = useHydrated();
  return useQuery({ ...sessionUserQueryOptions(), enabled: hydrated }).data;
}

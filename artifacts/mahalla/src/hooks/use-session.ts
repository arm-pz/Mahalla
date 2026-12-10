import { useCallback } from "react";
import { useLocation } from "wouter";
import { useGetCurrentSession } from "@workspace/api-client-react";

export function useSession() {
  const q = useGetCurrentSession();
  const user = q.data?.user ?? null;
  return { user, isLoading: q.isLoading, isZoneRep: user?.role === "zone_rep" };
}

/** Returns a function that sends signed-out users to /login and back again. */
export function useRequireAuth() {
  const { user } = useSession();
  const [location, setLocation] = useLocation();
  return useCallback(
    (action: () => void) => {
      if (user) {
        action();
        return;
      }
      setLocation(`/login?next=${encodeURIComponent(location)}`);
    },
    [user, location, setLocation],
  );
}

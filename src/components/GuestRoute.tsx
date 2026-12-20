import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { Spinner } from "./ui/spinner";

/** For the login and signup pages: a signed-in visitor goes straight to the dashboard. */
export default function GuestRoute({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await api.get("/auth/verify", { withCredentials: true });
        if (res.status === 200) {
          void navigate({ to: "/dashboard", replace: true });
          return;
        }
      } catch {
        /* not signed in: show the form */
      }
      if (live) setChecking(false);
    })();
    return () => {
      live = false;
    };
  }, [navigate]);

  if (checking) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        <Spinner />
      </div>
    );
  }
  return <>{children}</>;
}

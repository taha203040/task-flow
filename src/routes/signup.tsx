import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckSquare, ArrowLeft } from "lucide-react";
import { SignupForm } from "@/components/signup-form";
import GuestRoute from "@/components/GuestRoute";
import { workspaceHead } from "@/lib/workspace-head";

export const Route = createFileRoute("/signup")({
  head: () => workspaceHead("Sign up", "Create your Tasky account and collaborate on projects."),
  component: SignupPage,
});

function SignupPage() {
  return (
    <GuestRoute>
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-[#0f766e]/5 px-4 py-12">
      <Link
        to="/"
        className="absolute left-6 top-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to home
      </Link>

      <div className="flex w-full max-w-md flex-col gap-6">
        <Link
          to="/"
          aria-label="Tasky home"
          className="flex items-center justify-center gap-2 text-lg font-semibold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#0f766e] text-white">
            <CheckSquare className="size-4.5" aria-hidden="true" />
          </span>
          Tasky
        </Link>
        <SignupForm />
      </div>
    </div>
    </GuestRoute>
  );
}

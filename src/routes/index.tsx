import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCheck } from "lucide-react";
import { ColdEmailCrowdHero } from "@/components/ui/cold-email-crowd-hero";
import { LandingSections } from "@/components/ui/landing-sections";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tasky — Organize tasks, projects and teams in one place" },
      {
        name: "description",
        content:
          "Tasky helps teams plan projects, assign tasks and collaborate on a shared Kanban workspace.",
      },
      { property: "og:title", content: "Tasky — Organize tasks, projects and teams" },
      {
        property: "og:description",
        content: "Plan projects, assign tasks and collaborate with your team in one workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/favicon.svg",
      },
    ],
  }),
  component: Landing,
});

/* --------------------------------- logo ---------------------------------- */

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5">
      <span className="flex size-8 items-center justify-center rounded-lg bg-[#0f766e] text-white transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
        <CheckCheck className="size-5" />
      </span>
      <span className="text-xl font-bold text-foreground">
        tasky<span className="text-primary">.</span>
      </span>
    </Link>
  );
}

/* -------------------------------- landing -------------------------------- */

function Landing() {
  return (
    <div className="landing min-h-screen overflow-x-hidden bg-background text-foreground">
      <style>{`
        .landing .btn-cta { background: #0f766e; color: #ffffff; }
        .landing .btn-cta:hover { background: #115e59; }
        .landing { font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
      `}</style>
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-md">
        <nav aria-label="Main" className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center gap-x-6 px-4 py-2 sm:px-6">
          <Logo />
          <div className="order-last flex w-full gap-6 py-2 text-sm text-muted-foreground sm:order-none sm:w-auto">
            <a href="#product" className="transition-colors hover:text-foreground">Product</a>
            <a href="#about" className="transition-colors hover:text-foreground">How it works</a>
          </div>
          <div className="ml-auto flex gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Sign In</Link>
            </Button>
            <Button asChild size="sm" className="btn-cta">
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
        </nav>
      </header>
      <ColdEmailCrowdHero />
      <LandingSections />
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm text-muted-foreground">
              Task management for teams that want clarity.
            </p>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#about" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <Link to="/login" className="transition-colors hover:text-foreground">
              Sign In
            </Link>
            <Link to="/signup" className="transition-colors hover:text-foreground">
              Get Started
            </Link>
          </div>
        </div>
        <p className="border-t py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Tasky. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

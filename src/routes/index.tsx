import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CheckCheck, ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColdEmailCrowdHero } from "@/components/ui/cold-email-crowd-hero";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tasky — Organize tasks, projects and teams in one place" },
      { name: "description", content: "Tasky helps teams plan projects, assign tasks and collaborate on a shared Kanban workspace." },
      { property: "og:title", content: "Tasky — Organize tasks, projects and teams" },
      { property: "og:description", content: "Plan projects, assign tasks and collaborate with your team in one workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
        {
          rel: 'icon',
          type: 'image/svg+xml',
          href: '/favicon.svg',
        },
      ],
  }),
  component: Landing,
});

/* ------------------------------- content --------------------------------- */

const SERIF = "font-['Source_Serif_4',Georgia,serif] font-normal tracking-tight";

const FEATURES = [
  {
    title: "Teams own projects, projects own tasks",
    text: "Invite teammates with Owner, Admin or Member roles, and group work under each team.",
    label: "Team roles",
    tags: ["Owner", "Admin", "Member"],
  },
  {
    title: "Priorities and due dates",
    text: "Mark a task Low, Medium, High or Urgent and set when it's due.",
    label: "Priority levels",
    tags: ["Low", "Medium", "High", "Urgent"],
  },
];

const STEPS = [
  { title: "Create your workspace", text: "Sign up and set up a team for your group." },
  { title: "Organize projects and tasks", text: "Add projects, break them into tasks and set priorities." },
  { title: "Collaborate with your team", text: "Invite teammates, assign work and track progress." },
];

/* --------------------------------- logo ---------------------------------- */

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
        <CheckCheck className="size-5" />
      </span>
      <span className="text-xl font-bold text-foreground">tasky<span className="text-primary">.</span></span>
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
        {/*<nav className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center gap-x-6 px-4 py-2 sm:px-6">
          <Logo />
          <div className="order-last flex w-full gap-6 py-2 text-sm text-muted-foreground sm:order-none sm:w-auto">
            <a href="#product" className="transition-colors hover:text-foreground">Product</a>
            <a href="#about" className="transition-colors hover:text-foreground">How it works</a>
          </div>
          <div className="ml-auto flex gap-2">
            <Button asChild variant="ghost" size="sm"><Link to="/login">Sign In</Link></Button>
            <Button asChild size="sm" className="btn-cta"><Link to="/signup">Get Started</Link></Button>
          </div>
        </nav>*/}
      </header>

      <ColdEmailCrowdHero />

      {/* product / features */}
      <section id="product" aria-labelledby="product-title" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 id="product-title" className={`${SERIF} text-4xl sm:text-5xl`}>
            What Tasky does
          </h2>
          <div className="mt-12 divide-y border-y">
            {FEATURES.map((f) => (
              <div key={f.title} className="grid gap-5 py-10 md:grid-cols-2 md:items-center md:gap-12">
                <div>
                  <h3 className="text-xl font-semibold">{f.title}</h3>
                  <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
                <ul aria-label={f.label} className="flex flex-wrap gap-2 md:justify-end">
                  {f.tags.map((tag) => (
                    <li key={tag} className="rounded-lg border bg-card px-4 py-2 text-sm font-medium shadow-sm">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* how it works */}
      <section id="about" aria-labelledby="about-title" className="scroll-mt-20 bg-[#0f766e]/5 py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 id="about-title" className={`${SERIF} text-4xl sm:text-5xl`}>
            Up and running in three steps
          </h2>
          <ol className="mt-12 grid md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="relative border-l-2 border-[#0f766e]/30 pb-10 pl-8 last:pb-0 md:border-l-0 md:border-t-2 md:pb-0 md:pl-0 md:pr-8 md:pt-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[17px] top-0 flex size-8 items-center justify-center rounded-full bg-[#0f766e] text-sm font-semibold text-white md:-top-[17px] md:left-0"
                >
                  {i + 1}
                </span>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section aria-labelledby="cta-title" className="px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-3xl bg-[#134e4a] px-6 py-16 text-center">
          <h2 id="cta-title" className={`${SERIF} text-4xl text-white sm:text-5xl`}>
            Start organizing your work today
          </h2>
          <p className="mx-auto mt-4 max-w-md text-white/80">
            Bring your team, projects and tasks together in minutes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="group bg-white text-[#134e4a] hover:bg-teal-50">
              <Link to="/signup">
                Get Started
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="border border-white/40 text-white hover:bg-white/10 hover:text-white">
              <Link to="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm text-muted-foreground">Task management for teams that want clarity.</p>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#product" className="transition-colors hover:text-foreground">Product</a>
            <a href="#about" className="transition-colors hover:text-foreground">How it works</a>
            <Link to="/login" className="transition-colors hover:text-foreground">Sign In</Link>
            <Link to="/signup" className="transition-colors hover:text-foreground">Get Started</Link>
          </div>
        </div>
        <p className="border-t py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Tasky. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

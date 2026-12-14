import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MotionConfig, motion, type Variants } from "motion/react";
import { ArrowRight, Calendar, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const SERIF = "font-['Source_Serif_4',Georgia,serif] font-normal tracking-tight";
const ONCE = { once: true, amount: 0.3 } as const;

const group: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

function Underline({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={ONCE}
        transition={{ duration: 0.7, delay: 0.25 }}
        className="absolute -bottom-1 left-0 h-1 w-full origin-left rounded-full bg-[#0f766e]"
      />
    </span>
  );
}

/* ------------------------------ product visuals --------------------------- */

const row = "flex items-center justify-between gap-3 rounded-lg border bg-background p-3 text-sm";
const chip = "rounded-md px-2 py-0.5 text-xs font-semibold";

function BoardVisual() {
  return (
    <ul className="space-y-2">
      <motion.li variants={rise} className={row}>
        <span className="flex items-center gap-2">
          <motion.span
            variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { delay: 0.6 } } }}
            className="flex size-5 items-center justify-center rounded bg-[#0f766e] text-white"
          >
            <Check className="size-3" />
          </motion.span>
          <s className="text-muted-foreground">Create project structure</s>
        </span>
        <span className={`${chip} bg-teal-100 text-teal-900`}>Done</span>
      </motion.li>
      <motion.li variants={rise} className={row}>
        Prepare sprint tasks
        <span className={`${chip} bg-amber-100 text-amber-900`}>In Progress</span>
      </motion.li>
      <motion.li variants={rise} className={row}>
        Write launch brief
        <span className={`${chip} bg-muted`}>Todo</span>
      </motion.li>
    </ul>
  );
}

function TeamVisual() {
  const members = [
    { name: "Sara", role: "Owner" },
    { name: "Omar", role: "Admin" },
    { name: "Lina", role: "Member" },
  ];
  return (
    <ul className="space-y-2">
      {members.map((m) => (
        <motion.li key={m.name} variants={rise} className={row}>
          <span className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#0f766e]/10 font-semibold">
              {m.name[0]}
            </span>
            {m.name}
          </span>
          <span className={`${chip} bg-[#0f766e]/10`}>{m.role}</span>
        </motion.li>
      ))}
    </ul>
  );
}

function PriorityVisual() {
  return (
    <ul className="space-y-2">
      <motion.li variants={rise} className={row}>
        Audit onboarding flow
        <span className="grid">
          <motion.span
            variants={{ hidden: { opacity: 1 }, show: { opacity: 0, transition: { delay: 1 } } }}
            aria-hidden="true"
            className={`${chip} col-start-1 row-start-1 bg-amber-100 text-amber-900`}
          >
            Medium
          </motion.span>
          <motion.span
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 1 } } }}
            className={`${chip} col-start-1 row-start-1 bg-red-100 text-center text-red-900`}
          >
            Urgent
          </motion.span>
        </span>
      </motion.li>
      <motion.li variants={rise} className={row}>
        Invite the team
        <motion.span
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 1.3 } } }}
          className="flex items-center gap-1 text-xs text-muted-foreground"
        >
          <Calendar className="size-3.5" /> Due Friday
        </motion.span>
      </motion.li>
    </ul>
  );
}

const FEATURES = [
  {
    title: "Kanban and list views",
    text: "Move tasks from Todo to Done on a shared board, or switch to a list for each project.",
    Visual: BoardVisual,
  },
  {
    title: "Teams own projects, projects own tasks",
    text: "Invite teammates with Owner, Admin or Member roles, and group work under each team.",
    Visual: TeamVisual,
  },
  {
    title: "Priorities and due dates",
    text: "Mark a task Low, Medium, High or Urgent and set when it's due.",
    Visual: PriorityVisual,
  },
];

const STEPS = [
  { title: "Create your workspace", text: "Sign up and set up a team for your group." },
  { title: "Organize projects and tasks", text: "Add projects, break them into tasks and set priorities." },
  { title: "Collaborate with your team", text: "Invite teammates, assign work and track progress." },
];

/* -------------------------------- sections -------------------------------- */

export function LandingSections() {
  return (
    <MotionConfig reducedMotion="user">
      <section id="product" aria-labelledby="product-title" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 id="product-title" className={`${SERIF} text-4xl sm:text-5xl`}>
            What Tasky does
          </h2>
          {FEATURES.map(({ title, text, Visual }, i) => (
            <motion.div
              key={title}
              initial="hidden"
              whileInView="show"
              viewport={ONCE}
              variants={group}
              className="relative grid items-center gap-8 py-16 md:grid-cols-2 md:gap-16"
            >
              <motion.span
                aria-hidden="true"
                variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.7 } } }}
                className="absolute left-0 top-0 h-px w-full origin-left bg-border"
              />
              <motion.div variants={rise} className={i % 2 ? "md:order-2" : ""}>
                <h3 className={`${SERIF} text-3xl`}>{title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">{text}</p>
              </motion.div>
              <motion.div
                variants={group}
                aria-label={`Example: ${title}`}
                role="group"
                className="rounded-2xl border bg-card p-4 shadow-sm transition-colors hover:border-[#0f766e]/50"
              >
                <Visual />
              </motion.div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* statement */}
      <section className="px-4 py-32 text-center sm:px-6">
        <motion.div initial="hidden" whileInView="show" viewport={ONCE} variants={group}>
          <h2 className={`${SERIF} text-4xl leading-tight sm:text-6xl`}>
            <motion.span variants={rise} className="block">
              Less scattered work.
            </motion.span>
            <motion.span variants={rise} className="block">
              More <Underline>meaningful progress.</Underline>
            </motion.span>
          </h2>
          <motion.p variants={rise} className="mx-auto mt-8 max-w-xl text-lg text-muted-foreground">
            Everything your team needs to organize projects, manage responsibilities and move forward.
          </motion.p>
        </motion.div>
      </section>

      {/* how it works */}
      <section id="about" aria-labelledby="about-title" className="scroll-mt-20 bg-[#0f766e]/5 py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 id="about-title" className={`${SERIF} text-4xl sm:text-5xl`}>
            Up and running in three steps
          </h2>
          <motion.ol
            initial="hidden"
            whileInView="show"
            viewport={ONCE}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.35 } } }}
            className="relative mt-14 grid gap-10 md:grid-cols-3"
          >
            {/* progress line: vertical on mobile, horizontal on desktop */}
            <motion.span
              aria-hidden="true"
              variants={{ hidden: { scaleY: 0 }, show: { scaleY: 1, transition: { duration: 1.1 } } }}
              className="absolute left-0 top-0 h-full w-0.5 origin-top bg-[#0f766e] md:hidden"
            />
            <motion.span
              aria-hidden="true"
              variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.1 } } }}
              className="absolute left-0 top-0 hidden h-0.5 w-full origin-left bg-[#0f766e] md:block"
            />
            {STEPS.map((step, i) => (
              <motion.li key={step.title} variants={rise} className="pl-6 md:pl-0 md:pt-8">
                <span aria-hidden="true" className={`${SERIF} text-5xl text-[#0f766e]`}>
                  0{i + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.text}</p>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </section>

      {/* CTA */}
      <section aria-labelledby="cta-title" className="px-4 py-24 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={ONCE}
          variants={rise}
          className="mx-auto max-w-5xl rounded-3xl bg-[#134e4a] bg-[radial-gradient(ellipse_at_top,rgba(45,212,191,0.22),transparent_65%)] px-6 py-20 text-center"
        >
          <h2 id="cta-title" className={`${SERIF} text-4xl text-white sm:text-5xl`}>
            Start organizing your work today
          </h2>
          <p className="mx-auto mt-4 max-w-md text-white/80">
            Bring your team, projects and tasks together in minutes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="group bg-white text-[#134e4a] transition-transform hover:scale-105 hover:bg-teal-50">
              <Link to="/signup">
                Get Started
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="border border-white/40 text-white hover:bg-white/10 hover:text-white">
              <Link to="/login">Sign In</Link>
            </Button>
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, Pause, Play, Plus, Square, UserPlus } from "lucide-react";
import type { Bar, DashProps } from "../fy-types";
import { E_OUT, E_P4, ampm, dayOffset, fmtLong, fmtShort, hms, iso } from "../fy-utils";
import { Avatar, Card, CardTitle, Chip, Digit, Gauge, Highlight, Magnetic, StatCard, ViewHead, cardV, rowV } from "../fy-ui";

function BarsCard({ bars, initial }: { bars: Bar[]; initial: number }) {
  const cardRef = useRef<HTMLElement | null>(null);
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const [sel, setSel] = useState(initial);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const id = useId();

  useLayoutEffect(() => {
    const place = () => {
      const c = cardRef.current;
      const b = barRefs.current[sel];
      const t = tipRef.current;
      if (!c || !b || !t) return;
      const cr = c.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      setPos({ x: br.left + br.width / 2 - cr.left - t.offsetWidth / 2, y: br.top - cr.top - t.offsetHeight - 12 });
    };
    place();
    const c = cardRef.current;
    if (!c) return;
    const ro = new ResizeObserver(place);
    ro.observe(c);
    return () => ro.disconnect();
  }, [sel, ready]);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 950);
    return () => window.clearTimeout(t);
  }, []);

  const b = bars[sel] ?? bars[0];
  return (
    <motion.section
      ref={(el: HTMLElement | null) => {
        cardRef.current = el;
      }}
      variants={cardV}
      style={{ gridArea: "an" }}
      aria-labelledby={`${id}-h`}
      className="relative flex min-w-0 flex-col rounded-[20px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5"
    >
      <CardTitle id={`${id}-h`}>Tasks this week</CardTitle>
      <p className="sr-only">Tasks due each day this week. Solid bars show how many were finished; hatched bars are days still ahead, sized by how many tasks are due.</p>
      <ol className="mt-5 grid min-h-[170px] flex-1 grid-cols-7 gap-2 sm:gap-3 xl:min-h-[150px]">
        {bars.map((bar, i) => (
          <li key={bar.full} className="grid min-w-0 grid-rows-[1fr_auto] gap-2.5">
            <button
              ref={(el) => {
                barRefs.current[i] = el;
              }}
              type="button"
              aria-label={`${bar.full}, ${bar.label}`}
              aria-pressed={sel === i}
              onPointerEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              onClick={() => setSel(i)}
              style={{ height: `${bar.v}%` }}
              className="fy-focus relative min-h-10 w-full self-end overflow-hidden rounded-full [-webkit-tap-highlight-color:transparent]"
            >
              <motion.span
                initial={{ y: "101%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, ease: E_P4, delay: 0.55 + i * 0.07 }}
                className={`absolute inset-0 rounded-[inherit] transition-[filter] hover:brightness-110 ${
                  bar.kind === "plan" ? "fy-hatch" : bar.kind === "mid" ? "bg-[var(--fy-700)]" : bar.kind === "light" ? "bg-[var(--fy-400)]" : "bg-[var(--fy-strong)]"
                }`}
              />
            </button>
            <span aria-hidden="true" className={`text-center text-sm ${sel === i ? "font-semibold text-foreground" : "text-[var(--fy-faint)]"}`}>
              {bar.d}
            </span>
          </li>
        ))}
      </ol>
      <motion.div
        ref={tipRef}
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ x: pos.x, y: pos.y, opacity: ready ? 1 : 0, scale: ready ? 1 : 0.8 }}
        transition={{ x: { duration: 0.45, ease: E_OUT }, y: { duration: 0.45, ease: E_OUT }, opacity: { duration: 0.3 }, scale: { type: "spring", bounce: 0, duration: 0.45 } }}
        className="fy-stem pointer-events-none absolute left-0 top-0 z-[2] whitespace-nowrap rounded-[7px] bg-card px-2 py-[3px] text-[11px] font-semibold shadow-[0_0_0_1px_var(--border),0_6px_16px_-8px_rgb(19_26_21/0.35)]"
      >
        {b.label}
      </motion.div>
    </motion.section>
  );
}

export function DashboardView({ q, stats, projects, team, today, elapsed, running, next, bars, canInvite, onTracker, onDialog, onGo }: DashProps) {
  const plist = projects.filter((p) => !q || p.name.toLowerCase().includes(q));
  const tlist = team.filter((m) => !q || `${m.name} ${m.task}`.toLowerCase().includes(q));
  const digits = hms(elapsed).replace(/:/g, "").split("").map(Number);
  const pillCls = { done: "text-[var(--fy-text)] bg-[var(--fy-soft)]", prog: "text-[var(--fy-amber)] bg-[var(--fy-amber-bg)]", pend: "text-[var(--fy-rose)] bg-[var(--fy-rose-bg)]" };
  const pillTxt = { done: "Completed", prog: "In Progress", pend: "Pending" };
  return (
    <>
      <ViewHead title="Dashboard" sub="Everything your team is working on, in one place." id="fy-h-dashboard">
        <Magnetic className="fy-primary" onClick={() => onDialog("project")}>
          <Plus className="h-5 w-5" />
          Add Project
        </Magnetic>
        {canInvite ? (
          <Magnetic className="fy-ghost" onClick={() => onDialog("member")}>
            <UserPlus className="h-5 w-5" />
            Invite Member
          </Magnetic>
        ) : null}
      </ViewHead>

      <div className="fy-grid">
        <StatCard area="s1" hero title="Total Projects" value={stats.total} note="Across the workspace" onOpen={() => onGo("projects")} />
        <StatCard area="s2" title="Ended Projects" value={stats.ended} note="Completed or archived" onOpen={() => onGo("projects")} />
        <StatCard area="s3" title="Running Projects" value={stats.running} note="Currently active" onOpen={() => onGo("projects")} />
        <StatCard area="s4" title="Pending Projects" value={stats.pending} note="Not started or on hold" onOpen={() => onGo("projects")} />

        <BarsCard bars={bars} initial={bars.findIndex((b) => b.kind === "dark")} />

        <Card area="re" className="flex flex-col" label="Reminders">
          <CardTitle>Reminders</CardTitle>
          {next ? (
            <>
              <p className="mt-5 text-[21px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--fy-text)] xl:text-[22px]">{next.e.title}</p>
              <p className="mb-5 mt-2 text-[14px] text-muted-foreground">
                {next.e.d === 0 ? "Today" : next.e.d === 1 ? "Tomorrow" : fmtShort.format(next.date)}
                {next.e.from ? (
                  <>
                    {" · "}
                    <time dateTime={next.e.from}>{ampm(next.e.from)}</time>
                    {next.e.to ? (
                      <>
                        {" - "}
                        <time dateTime={next.e.to}>{ampm(next.e.to)}</time>
                      </>
                    ) : null}
                  </>
                ) : (
                  " · All day"
                )}
              </p>
            </>
          ) : (
            <p className="mb-5 mt-5 text-[15px] text-[var(--fy-faint)]">Nothing coming up. Task due dates and events show here.</p>
          )}
          <button type="button" onClick={() => onGo("calendar")} className="fy-focus fy-primary mt-auto inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full text-[15px] font-medium text-[#f2f8f4]">
            <CalendarDays className="h-5 w-5" />
            Open calendar
          </button>
        </Card>

        <div className="fy-side">
          <Card area="pr" className="fy-grow flex flex-col" label="Projects">
            <div className="flex items-center justify-between gap-3">
              <CardTitle>Projects</CardTitle>
              <Chip icon={Plus} onClick={() => onDialog("project")}>
                New
              </Chip>
            </div>
            <ul className="fy-scroll mt-4 grid max-h-[244px] gap-3.5 overflow-y-auto overscroll-contain pr-1">
              <AnimatePresence initial={false}>
                {plist.map((p, i) => (
                  <motion.li
                    key={p.id}
                    layout="position"
                    custom={i}
                    variants={rowV}
                    exit={{ opacity: 0, x: 18, transition: { duration: 0.2 } }}
                    className="flex items-center gap-3.5"
                  >
                    <span aria-hidden="true" className={`fy-pico fy-pico-${p.pico}`} />
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-medium leading-[1.3]">
                        <Highlight text={p.name} q={q} />
                      </span>
                      <span className="block text-xs text-[var(--fy-faint)]">
                        {p.due === null ? (
                          "No due date"
                        ) : (
                          <>
                            Due date: <time dateTime={iso(dayOffset(today, p.due))}>{fmtLong.format(dayOffset(today, p.due))}</time>
                          </>
                        )}
                      </span>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {plist.length === 0 ? <p className="mt-3 text-[13.5px] text-[var(--fy-faint)]">{q ? "No projects match your search." : "No projects yet."}</p> : null}
          </Card>

          <motion.section variants={cardV} style={{ gridArea: "tr" }} aria-label="Time tracker" className="fy-swirl flex min-h-[200px] flex-col rounded-[20px] p-[18px] shadow-[var(--fy-shadow)] sm:p-5">
            <h2 className="text-[18px] font-medium tracking-[-0.02em]">Time Tracker</h2>
            <p role="timer" aria-label={`Tracked time ${hms(elapsed)}`} className="mt-auto flex justify-center pt-3 text-center text-[40px] font-semibold tracking-[-0.02em] xl:text-[42px]">
              <span aria-hidden="true" className="flex">
                {digits.map((d, i) => (
                  <span key={i} className="flex">
                    {i === 2 || i === 4 ? <span className="px-[0.02em]">:</span> : null}
                    <Digit d={d} />
                  </span>
                ))}
              </span>
            </p>
            <div className="mt-3 flex justify-center gap-3.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onTracker("toggle")}
                aria-label={running ? "Pause timer" : "Start timer"}
                className="grid h-[50px] w-[50px] place-items-center rounded-full bg-[#f1f8f3] text-[var(--fy-950)] outline-none focus-visible:shadow-[0_0_0_3px_var(--fy-deep),0_0_0_5px_#f1f8f3]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={running ? "p" : "s"} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ type: "spring", bounce: 0, duration: 0.45 }}>
                    {running ? <Pause className="h-5 w-5" fill="currentColor" strokeWidth={0} /> : <Play className="h-5 w-5 translate-x-px" fill="currentColor" strokeWidth={0} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onTracker("stop")}
                aria-label="Stop and log timer"
                className="grid h-[50px] w-[50px] place-items-center rounded-full bg-[#d63a3a] text-[#f1f8f3] outline-none focus-visible:shadow-[0_0_0_3px_var(--fy-deep),0_0_0_5px_#f1f8f3]"
              >
                <Square className="h-[18px] w-[18px]" fill="currentColor" strokeWidth={0} />
              </motion.button>
            </div>
          </motion.section>
        </div>

        <Card area="tm" label="Team collaboration">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Team Collaboration</CardTitle>
            {canInvite ? (
              <Chip icon={Plus} onClick={() => onDialog("member")}>
                Invite
              </Chip>
            ) : null}
          </div>
          <ul className="mt-4 grid gap-3">
            <AnimatePresence initial={false}>
              {tlist.map((m, i) => (
                <motion.li key={m.id} layout="position" custom={i + 3} variants={rowV} exit={{ opacity: 0, x: 18, transition: { duration: 0.2 } }} className="flex items-center gap-3.5">
                  <Avatar name={m.name} tint={m.tint} size={42} />
                  <span className="grid min-w-0 flex-1">
                    <span className="text-[15px] font-medium">
                      <Highlight text={m.name} q={q} />
                    </span>
                    <span className="truncate text-[12.5px] text-[var(--fy-faint)]">
                      Working on <b className="font-semibold text-foreground">{m.task}</b>
                    </span>
                  </span>
                  <span className={`flex-none rounded-md px-2 py-0.5 text-[11px] font-medium shadow-[inset_0_0_0_1px_currentColor] ${pillCls[m.state]}`}>{pillTxt[m.state]}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {tlist.length === 0 ? <p className="mt-3 text-[13.5px] text-[var(--fy-faint)]">{q ? "No teammates match your search." : "No teammates yet."}</p> : null}
        </Card>

        <Card area="pg" className="flex flex-col" label="Project progress">
          <CardTitle>Project Progress</CardTitle>
          <Gauge stats={stats} />
          <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-4 w-4 rounded-full bg-[var(--fy-700)]" />
              Completed
            </li>
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-4 w-4 rounded-full bg-[var(--fy-strong)]" />
              In Progress
            </li>
            <li className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="fy-sw-hatch h-4 w-4 rounded-full" />
              Pending
            </li>
          </ul>
        </Card>
      </div>
    </>
  );
}

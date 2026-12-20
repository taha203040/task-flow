/**
 * Project dashboard: kanban board, calendar and overview, driven entirely by props.
 * It holds no sample data; pass your own people, tasks, projects, events and notices.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { Bell, Moon, Search, Sun, X } from "lucide-react";
import { DashboardView as DashboardViewComponent } from "./dashboard/views/dashboard-view";
import { TasksView } from "./dashboard/views/tasks-view";
import { CalendarView } from "./dashboard/views/calendar-view";
import { ProjectsView } from "./dashboard/views/projects-view";
import { TeamsView } from "./dashboard/views/teams-view";
import { SettingsView } from "./dashboard/views/settings-view";
import { InboxView } from "./dashboard/views/inbox-view";
import { Sidebar, TabBar } from "./dashboard/shell/sidebar";
import { Tray } from "./dashboard/shell/tray";
import { Avatar, Dialog, Logo, Toast, viewV } from "./dashboard/fy-ui";
import type { CalEvent, DialogKind, EventInput, Field, InvitationInput, Member, MemberInput, Notice, Person, PersonInput, Pri, Profile, Project, ProjectInput, ProjectDashboardProps, Stats, Status, Task, TaskInput, TeamInput, Theme, View } from "./dashboard/fy-types";
import { ACCENTS, E_OUT, EMAIL_RE, TINTS, TZS, dayOffset, daysBetween, hms, iso, noon, parseIso, toEvent, toProject, toTask, weekBars } from "./dashboard/fy-utils";
import { FY_CSS, fyRootClass, fyRootStyle } from "./dashboard/fy-styles";

export type { EventInput, InvitationInput, Kind, MemberInput, Notice, PersonInput, Pri, ProjectDashboardProps, ProjectInput, ProjectStatus, Status, TaskInput, TeamInput, View as DashboardView } from "./dashboard/fy-types";
const NO_PEOPLE: PersonInput[] = [];
const NO_TASKS: TaskInput[] = [];
const NO_PROJECTS: ProjectInput[] = [];
const NO_TEAM: MemberInput[] = [];
const NO_TEAMS: TeamInput[] = [];
const NO_EVENTS: EventInput[] = [];
const NO_NOTICES: Notice[] = [];
const NO_INVITATIONS: InvitationInput[] = [];
const DEFAULT_TAGS = ["General"];

export default function ProjectDashboard({
  accent: accentProp = "#1d7347",
  workspaceName = "Workspace",
  userName = "",
  userEmail = "",
  currentUserId = "",
  theme: themeProp = "light",
  className = "",
  people: peopleProp = NO_PEOPLE,
  tasks: tasksProp = NO_TASKS,
  projects: projectsProp = NO_PROJECTS,
  team: teamProp = NO_TEAM,
  teams: teamsProp = NO_TEAMS,
  events: eventsProp = NO_EVENTS,
  notices: noticesProp = NO_NOTICES,
  invitations: invitationsProp = NO_INVITATIONS,
  activityError = "",
  tags: tagsProp = DEFAULT_TAGS,
  onTaskMove,
  onTaskCreate,
  onProjectCreate,
  onMemberInvite,
  onTeamCreate,
  onNoticesRead,
  onInboxReload,
  onInvitationRespond,
  onMemberRemove,
  onLogTime,
  initialView,
  backLabel,
  onBack,
}: ProjectDashboardProps) {
  /* Props only set the starting look. Settings owns it after that; a prop that
     later changes (the page's dark class, a Controls edit) still wins once. */
  const [theme, setTheme] = useState<Theme>(themeProp);
  const [accent, setAccent] = useState(accentProp);
  const [weekStart, setWeekStart] = useState<0 | 1>(1);
  const [profile, setProfile] = useState<Profile>(() => ({ name: userName, email: userEmail, role: "", tz: TZS[0], bio: "" }));
  const seen = useRef({ themeProp, accentProp, userName, userEmail });
  useEffect(() => {
    const p = seen.current;
    if (p.themeProp !== themeProp) setTheme(themeProp);
    if (p.accentProp !== accentProp) setAccent(accentProp);
    if (p.userName !== userName || p.userEmail !== userEmail) setProfile((pr) => ({ ...pr, name: userName, email: userEmail }));
    seen.current = { themeProp, accentProp, userName, userEmail };
  }, [themeProp, accentProp, userName, userEmail]);
  const me = profile.name;
  const [today] = useState(noon);
  const [view, setView] = useState<View>(initialView ?? "dashboard");
  const [query, setQuery] = useState("");
  const [tasks, setTasks] = useState<Task[]>(() => tasksProp.map((t) => toTask(t, today)));
  const [projects, setProjects] = useState<Project[]>(() => projectsProp.map((p, i) => toProject(p, i, today)));
  const [tracker, setTracker] = useState<{ acc: number; since: number | null }>({ acc: 0, since: null });
  const [now, setNow] = useState(() => Date.now());
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [inviteTeam, setInviteTeam] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);
  const [notes, setNotes] = useState<Notice[]>(noticesProp);
  const [tray, setTray] = useState(false);
  const [newMsg, setNewMsg] = useState<{ id: number; text: string } | null>(null);
  const [msgPaused, setMsgPaused] = useState(false);
  const [fresh, setFresh] = useState<Set<string>>(() => new Set());
  const reduceMotion = useReducedMotion();
  const seenIds = useRef<Set<string>>(new Set());
  const firstNotices = useRef(true);
  const boardRef = useRef<HTMLElement | null>(null);
  const bellRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  /* Whatever the parent holds is the truth: a new array from the parent replaces local state. */
  const committed = useRef<Record<string, Status>>({});
  useEffect(() => {
    committed.current = Object.fromEntries(tasksProp.map((t) => [t.id, t.status]));
    setTasks(tasksProp.map((t) => toTask(t, today)));
  }, [tasksProp, today]);
  useEffect(() => setProjects(projectsProp.map((p, i) => toProject(p, i, today))), [projectsProp, today]);
  useEffect(() => setNotes(noticesProp), [noticesProp]);
  useEffect(() => {
    if (firstNotices.current) {
      firstNotices.current = false;
      for (const n of noticesProp) seenIds.current.add(n.id);
      return;
    }
    const freshNotices = noticesProp.filter((n) => !seenIds.current.has(n.id));
    if (!freshNotices.length) return;
    for (const n of freshNotices) seenIds.current.add(n.id);
    const unreadFresh = freshNotices.filter((n) => n.unread);
    if (!unreadFresh.length) return;
    if (tray || (typeof document !== "undefined" && document.hidden)) return;
    setNewMsg({
      id: Date.now(),
      text: unreadFresh.length === 1 ? unreadFresh[0].text : `${unreadFresh.length} new notifications`,
    });
  }, [noticesProp, tray]);
  useEffect(() => {
    if (!newMsg || msgPaused) return;
    const t = window.setTimeout(() => setNewMsg(null), 5000);
    return () => window.clearTimeout(t);
  }, [newMsg, msgPaused]);
  useEffect(() => {
    if (!newMsg) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNewMsg(null);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [newMsg]);
  useEffect(() => {
    if (initialView) setView(initialView);
  }, [initialView]);

  /* A drag moves a card through several columns before it lands, so report status changes once it settles. */
  const tasksLive = useRef(tasks);
  tasksLive.current = tasks;
  const moveCb = useRef(onTaskMove);
  moveCb.current = onTaskMove;
  const flushTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (flushTimer.current !== null) window.clearTimeout(flushTimer.current);
  }, []);
  const applyTasks = useCallback<Dispatch<SetStateAction<Task[]>>>((u) => {
    const next = typeof u === "function" ? u(tasksLive.current) : u;
    tasksLive.current = next;
    setTasks(next);
    if (!moveCb.current) return;
    if (flushTimer.current !== null) window.clearTimeout(flushTimer.current);
    flushTimer.current = window.setTimeout(() => {
      for (const t of tasksLive.current) {
        const was = committed.current[t.id];
        if (was !== undefined && was !== t.status) {
          committed.current[t.id] = t.status;
          moveCb.current?.(t.id, t.status);
        }
      }
    }, 400);
  }, []);

  const people = useMemo<Person[]>(
    () => peopleProp.map((p, i) => ({ id: p.id, name: p.id === currentUserId && me ? me : p.name, tint: p.tint ?? TINTS[i % TINTS.length] })),
    [peopleProp, currentUserId, me],
  );
  const team = useMemo<Member[]>(() => teamProp.map((m, i) => ({ ...m, tint: m.tint ?? TINTS[i % TINTS.length] })), [teamProp]);
  const events = useMemo(() => eventsProp.map((e) => toEvent(e, today)), [eventsProp, today]);
  /* Tasks with a due date are deadlines on the calendar too. */
  const calendar = useMemo<CalEvent[]>(
    () => [
      ...events,
      ...tasks.filter((t) => t.due !== null && t.status !== "done").map((t): CalEvent => ({ id: `due-${t.id}`, d: t.due as number, from: "", to: "", title: t.title, kind: "deadline", who: t.who })),
    ],
    [events, tasks],
  );
  const next = useMemo(() => {
    const e = calendar.filter((x) => x.d >= 0).sort((a, b) => a.d - b.d || a.from.localeCompare(b.from))[0];
    return e ? { e, date: dayOffset(today, e.d) } : null;
  }, [calendar, today]);
  const bars = useMemo(() => weekBars(tasks, today, weekStart), [tasks, today, weekStart]);
  const stats = useMemo<Stats>(
    () => ({
      total: projects.length,
      ended: projects.filter((p) => p.status === "ended").length,
      running: projects.filter((p) => p.status === "running").length,
      pending: projects.filter((p) => p.status === "pending").length,
    }),
    [projects],
  );
  const q = query.trim().toLowerCase();
  const dark = theme === "dark";
  const openCount = tasks.filter((t) => t.status !== "done").length;
  const sprintPct = Math.round((tasks.filter((t) => t.status === "done").length / Math.max(tasks.length, 1)) * 100);
  const unreadCount = notes.filter((n) => n.unread).length + invitationsProp.length;
  useEffect(() => {
    if (typeof document === "undefined") return;
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = unreadCount > 0 ? `(${unreadCount}) ${base}` : base;
    return () => {
      document.title = base;
    };
  }, [unreadCount]);

  const ticking = tracker.since !== null;
  useEffect(() => {
    if (!ticking) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [ticking]);
  const elapsed = Math.floor(tracker.acc + (tracker.since !== null ? Math.max(0, now - tracker.since) / 1000 : 0));

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const say = (msg: string) => setToast({ id: Date.now(), msg });

  const go = (v: View) => {
    setTray(false);
    if (v === view) return;
    setView(v);
    boardRef.current?.scrollTo({ top: 0 });
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) window.scrollTo({ top: 0 });
  };

  const onTracker = (a: "toggle" | "stop") => {
    const t = Date.now();
    setNow(t);
    if (a === "toggle") {
      setTracker((s) => (s.since !== null ? { acc: s.acc + (t - s.since) / 1000, since: null } : { acc: s.acc, since: t }));
      return;
    }
    if (elapsed) onLogTime?.(elapsed);
    say(elapsed ? `Logged ${hms(elapsed)}` : "Timer is already at zero");
    setTracker({ acc: 0, since: null });
  };

  const dialogs: Record<DialogKind, { title: string; submit: string; fields: Field[] }> = {
    project: {
      title: "New project",
      submit: "Add project",
      fields: [
        { name: "name", label: "Project name", type: "text", value: "" },
        { name: "due", label: "Due date", type: "date", value: iso(dayOffset(today, 14)), min: iso(today) },
      ],
    },
    team: {
      title: "New team",
      submit: "Create team",
      fields: [{ name: "name", label: "Team name", type: "text", value: "" }],
    },
    member: {
      title: "Invite a teammate",
      submit: "Send invite",
      fields: [{ name: "email", label: "Email address", type: "text", value: "" }],
    },
    task: {
      title: "New task",
      submit: "Add task",
      fields: [
        { name: "title", label: "Task title", type: "text", value: "" },
        { name: "tag", label: "Label", type: "select", value: tagsProp[0] ?? "General", options: tagsProp.length ? tagsProp : DEFAULT_TAGS },
        { name: "pri", label: "Priority", type: "select", value: "Medium", options: ["High", "Medium", "Low"] },
        { name: "due", label: "Due date", type: "date", value: iso(dayOffset(today, 7)), min: iso(today) },
      ],
    },
  };

  const submit = (kind: DialogKind, v: Record<string, string>) => {
    if (kind === "member") {
      const email = (v.email ?? "").trim();
      if (!EMAIL_RE.test(email)) {
        say("Enter a valid email address");
        return;
      }
      setDialog(null);
      onMemberInvite?.(email, inviteTeam);
      setInviteTeam(undefined);
      say(`Invite sent to ${email}`);
      return;
    }
    if (kind === "team") {
      const name = (v.name ?? "").trim().slice(0, 60);
      if (!name) {
        say("Give the team a name");
        return;
      }
      setDialog(null);
      onTeamCreate?.(name);
      say(`“${name}” created`);
      return;
    }
    if (kind === "project") {
      const name = (v.name ?? "").trim().slice(0, 60);
      if (!name) {
        say("Give the project a name");
        return;
      }
      setDialog(null);
      const due = v.due || iso(dayOffset(today, 14));
      if (onProjectCreate) onProjectCreate({ name, due });
      else setProjects((p) => [...p, { id: `local-${Date.now()}`, name, due: Math.max(0, daysBetween(today, parseIso(due))), status: "pending", pico: "new" }]);
      say(`“${name}” added to projects`);
      return;
    }
    const title = (v.title ?? "").trim().slice(0, 60);
    if (!title) {
      say("Give the task a title");
      return;
    }
    setDialog(null);
    const pri: Pri = v.pri === "High" ? "high" : v.pri === "Low" ? "low" : "med";
    const tag = tagsProp.includes(v.tag ?? "") ? (v.tag as string) : (tagsProp[0] ?? "General");
    const due = v.due || iso(dayOffset(today, 7));
    if (onTaskCreate) onTaskCreate({ title, tag, pri, due });
    else {
      const id = `local-${Date.now()}`;
      setFresh((f) => new Set(f).add(id));
      setTasks((ts) => [{ id, title, tag, pri, status: "todo", due: daysBetween(today, parseIso(due)), who: currentUserId ? [currentUserId] : [], prog: 0, notes: 0 }, ...ts]);
    }
    say(`“${title}” added to To do`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={fyRootClass(dark, className)} style={fyRootStyle(accent)}>
        <style>{FY_CSS}</style>
        <div className="mx-auto flex min-h-[100dvh] w-full max-w-[100rem] gap-[14px] p-2.5 sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden">
          <Sidebar view={view} onGo={go} workspaceName={workspaceName} openCount={openCount} unreadCount={unreadCount} sprintPct={sprintPct} backLabel={backLabel} onBack={onBack} />

          <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
            <motion.header
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: E_OUT, delay: 0.08 }}
              className="relative z-30 flex items-center gap-2 rounded-[22px] bg-muted p-2.5 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-3"
            >
              {onBack ? (
                <button type="button" onClick={onBack} className="fy-focus grid h-11 w-11 flex-none place-items-center rounded-full lg:hidden" title={backLabel || workspaceName}>
                  <Logo className="h-9 w-9 text-[var(--fy-mark)]" />
                  <span className="sr-only">{backLabel || workspaceName}</span>
                </button>
              ) : (
                <span className="grid h-11 w-11 flex-none place-items-center lg:hidden" title={workspaceName}>
                  <Logo className="h-9 w-9 text-[var(--fy-mark)]" />
                  <span className="sr-only">{workspaceName}</span>
                </span>
              )}
              <form role="search" className="relative min-w-0 flex-1 sm:max-w-[380px]" onSubmit={(e) => e.preventDefault()}>
                <label htmlFor="fy-search" className="sr-only">
                  Search projects, tasks and people
                </label>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground" aria-hidden="true" />
                <input
                  ref={searchRef}
                  id="fy-search"
                  type="search"
                  autoComplete="off"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setQuery("");
                  }}
                  placeholder={view === "tasks" ? "Search tasks" : view === "calendar" ? "Search events" : view === "inbox" ? "Search notifications" : view === "dashboard" || view === "projects" ? "Search projects" : view === "teams" ? "Search teams" : "Search"}
                  className="h-11 w-full rounded-full border-0 bg-card pl-11 pr-4 text-[15px] text-foreground outline-none placeholder:text-[var(--fy-faint)] focus-visible:shadow-[0_0_0_3px_var(--muted),0_0_0_5px_var(--fy-600)] sm:h-12 sm:pl-12 [&::-webkit-search-cancel-button]:hidden"
                />
              </form>
              <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  onClick={() => setTheme(dark ? "light" : "dark")}
                  aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                  className="fy-focus relative grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-card sm:h-12 sm:w-12"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={theme} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.3, ease: E_OUT }}>
                      {dark ? <Sun className="h-5 w-5" strokeWidth={1.8} /> : <Moon className="h-5 w-5" strokeWidth={1.8} />}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
                <div className="sm:relative">
                  <motion.button
                    ref={bellRef}
                    type="button"
                    whileHover={{ y: -2 }}
                    onClick={() => {
                      const next = !tray;
                      setTray(next);
                      if (next) {
                        setNewMsg(null);
                        onInboxReload?.();
                      }
                    }}
                    aria-expanded={tray}
                    aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
                    className="fy-focus relative grid h-11 w-11 place-items-center rounded-full bg-card sm:h-12 sm:w-12"
                  >
                    <Bell className="h-5 w-5" strokeWidth={1.8} />
                    <AnimatePresence>
                      {unreadCount > 0 ? (
                        <motion.span
                          key={unreadCount}
                          initial={reduceMotion ? false : { scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { scale: 0, opacity: 0, transition: { duration: 0.15 } }}
                          transition={reduceMotion ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.45 }}
                          aria-hidden="true"
                          className="absolute -right-1 -top-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--fy-rose)] px-1 text-[10.5px] font-semibold leading-none text-[var(--fy-100)] shadow-[0_0_0_2px_var(--card)] sm:-right-0.5 sm:-top-0.5"
                        >
                          {unreadCount > 9 ? "+9" : unreadCount}
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </motion.button>
                  <span className="sr-only" aria-live="polite">
                    {unreadCount > 0 ? `${unreadCount} unread notifications` : ""}
                  </span>
                  <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 top-[76px] z-50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+12px)]">
                    <AnimatePresence>
                      {newMsg && !tray ? (
                        <motion.div
                          key={newMsg.id}
                          initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, transition: { duration: 0.15 } }}
                          transition={reduceMotion ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.4 }}
                          onMouseEnter={() => setMsgPaused(true)}
                          onMouseLeave={() => setMsgPaused(false)}
                          onFocus={() => setMsgPaused(true)}
                          onBlur={() => setMsgPaused(false)}
                          className="pointer-events-auto mx-auto w-full max-w-[320px] rounded-[16px] bg-card p-3 shadow-[var(--fy-pop)]"
                        >
                          <div className="flex items-start gap-2.5">
                            <span aria-hidden="true" className="mt-1.5 h-2 w-2 flex-none rounded-full bg-[var(--fy-700)]" />
                            <button
                              type="button"
                              onClick={() => {
                                setNewMsg(null);
                                setTray(true);
                                onInboxReload?.();
                              }}
                              className="fy-focus block min-w-0 flex-1 truncate text-left text-[13.5px] font-medium leading-[1.4] text-foreground"
                            >
                              {newMsg.text}
                            </button>
                            <button
                              type="button"
                              onClick={() => setNewMsg(null)}
                              aria-label="Dismiss notification"
                              className="fy-focus grid h-7 w-7 flex-none place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                  <AnimatePresence>
                    {tray ? (
                      <Tray
                        notes={notes}
                        people={people}
                        invitations={invitationsProp}
                        onInvitationRespond={(id, decision) => onInvitationRespond?.(id, decision)}
                        bellRef={bellRef}
                        onClose={() => setTray(false)}
                        onRead={() => {
                          const ids = notes.filter((n) => n.unread).map((n) => n.id);
                          setNotes((ns) => ns.map((n) => ({ ...n, unread: false })));
                          if (ids.length) onNoticesRead?.(ids);
                        }}
                        onOpen={(n) => {
                          setNotes((ns) => ns.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
                          if (n.unread) onNoticesRead?.([n.id]);
                          go(n.view);
                          setTray(false);
                        }}
                        onViewAll={() => {
                          setTray(false);
                          go("inbox");
                        }}
                      />
                    ) : null}
                  </AnimatePresence>
                </div>
                <button type="button" onClick={() => go("settings")} aria-label={`Account settings for ${me}`} className="fy-focus hidden items-center gap-3 rounded-full py-0.5 pl-0.5 pr-1.5 text-left sm:flex">
                  <Avatar name={me} tint="#f4c9b4" size={44} />
                  <span className="hidden xl:grid">
                    <span className="max-w-[180px] truncate text-[15px] font-medium leading-tight">{me}</span>
                    <span className="max-w-[180px] truncate text-[13px] text-muted-foreground">{profile.email}</span>
                  </span>
                </button>
              </div>
            </motion.header>

            <motion.main
              ref={(el: HTMLElement | null) => {
                boardRef.current = el;
              }}
              layoutScroll
              aria-labelledby={`fy-h-${view}`}
              className="fy-scroll min-w-0 flex-1 rounded-[22px] bg-muted px-2.5 pb-28 pt-6 sm:rounded-[26px] sm:px-[22px] lg:min-h-0 lg:overflow-y-auto lg:pb-[22px]"
            >
              <AnimatePresence mode="wait">
                <motion.div key={view} variants={viewV} initial="hidden" animate="show" exit="exit" className="lg:flex lg:min-h-full lg:flex-col">
                  {view === "dashboard" ? (
                    <DashboardViewComponent
                      q={q}
                      stats={stats}
                      projects={projects}
                      team={team}
                      today={today}
                      elapsed={elapsed}
                      running={tracker.since !== null}
                      next={next}
                      bars={bars}
                      canInvite={!!onMemberInvite}
                      onTracker={onTracker}
                      onDialog={setDialog}
                      onGo={go}
                    />
                  ) : view === "tasks" ? (
                    <TasksView q={q} tasks={tasks} setTasks={applyTasks} people={people} meId={currentUserId} today={today} fresh={fresh} onDialog={setDialog} onToast={say} />
                  ) : view === "calendar" ? (
                    <CalendarView q={q} people={people} events={calendar} today={today} weekStart={weekStart} />
                  ) : view === "projects" ? (
                    <ProjectsView q={q} projects={projects} tasks={tasks} people={people} today={today} onDialog={setDialog} />
                  ) : view === "teams" ? (
                    <TeamsView
                      q={q}
                      teams={teamsProp}
                      projects={projects}
                      tasks={tasks}
                      people={people}
                      today={today}
                      canInvite={!!onMemberInvite}
                      canCreate={!!onTeamCreate}
                      onDialog={setDialog}
                      onInvite={(id) => {
                        setInviteTeam(id);
                        setDialog("member");
                      }}
                      onMemberRemove={onMemberRemove}
                    />
                  ) : view === "inbox" ? (
                    <InboxView
                      q={q}
                      notices={notes}
                      invitations={invitationsProp}
                      activityError={activityError}
                      onReload={() => onInboxReload?.()}
                      onMarkRead={() => {
                        const ids = notes.filter((n) => n.unread).map((n) => n.id);
                        setNotes((ns) => ns.map((n) => ({ ...n, unread: false })));
                        if (ids.length) onNoticesRead?.(ids);
                      }}
                      onOpenNotice={(n) => {
                        setNotes((ns) => ns.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
                        if (n.unread) onNoticesRead?.([n.id]);
                        if (n.view !== "inbox") go(n.view);
                      }}
                      onInvitationRespond={(id, decision) => onInvitationRespond?.(id, decision)}
                    />
                  ) : view === "settings" ? (
                    <SettingsView
                      theme={theme}
                      onTheme={setTheme}
                      accent={accent}
                      onAccent={(hex) => {
                        setAccent(hex);
                        say(`Accent set to ${ACCENTS.find((a) => a.hex === hex)?.label ?? "custom"}`);
                      }}
                      weekStart={weekStart}
                      onWeekStart={(w) => {
                        setWeekStart(w);
                        say(`Weeks now start on ${w === 1 ? "Monday" : "Sunday"}`);
                      }}
                      profile={profile}
                      onProfile={setProfile}
                      onToast={say}
                    />
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </motion.main>
          </div>
        </div>

        <TabBar view={view} onGo={go} openCount={openCount} unreadCount={unreadCount} />

        <AnimatePresence>
          {dialog ? (
            <Dialog key={dialog} title={dialogs[dialog].title} submit={dialogs[dialog].submit} fields={dialogs[dialog].fields} onClose={() => {
                setDialog(null);
                setInviteTeam(undefined);
              }} onSubmit={(v) => submit(dialog, v)} />
          ) : null}
        </AnimatePresence>

        <Toast toast={toast} />
      </div>
    </MotionConfig>
  );
}

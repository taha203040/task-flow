import { CalendarDays, FolderKanban, Inbox, LayoutDashboard, Settings, SquareCheckBig, Users } from "lucide-react";
import type { Bar, CalEvent, EventInput, Kind, NavItem, Pico, Pri, Project, ProjectInput, Status, Task, TaskInput } from "./fy-types";

export const STATUSES: { id: Status; label: string; dot: string }[] = [
  { id: "todo", label: "To do", dot: "var(--fy-hatch)" },
  { id: "progress", label: "In progress", dot: "#e8a317" },
  { id: "review", label: "In review", dot: "#3b5bdb" },
  { id: "done", label: "Done", dot: "var(--fy-600)" },
];

export const KINDS: Record<Kind, string> = { meeting: "Meeting", team: "Team", review: "Review", deadline: "Deadline", social: "Social" };
export const PRI_LABEL: Record<Pri, string> = { high: "High", med: "Medium", low: "Low" };
export const KNOWN_TAGS = ["design", "backend", "frontend", "qa", "marketing"];
export const tagCls = (t: string) => `fy-tag-${KNOWN_TAGS.includes(t.toLowerCase()) ? t.toLowerCase() : "general"}`;
export const PICOS: Pico[] = ["api", "flow", "dash", "speed", "qa"];
export const TINTS = ["#f6c6c2", "#cdeccf", "#cfd6f7", "#f5dfb5", "#e5d3f5", "#c9ebf0"];

export const NAV_GROUPS: { id: string; label: string; items: NavItem[] }[] = [
  {
    id: "menu",
    label: "Menu",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "inbox", label: "Inbox", icon: Inbox },
      { id: "tasks", label: "Tasks", icon: SquareCheckBig },
      { id: "calendar", label: "Calendar", icon: CalendarDays },
      { id: "projects", label: "Projects", icon: FolderKanban },
      { id: "teams", label: "Teams", icon: Users },
    ],
  },
  {
    id: "general",
    label: "General",
    items: [
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
];
export const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

export const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const E_IN: [number, number, number, number] = [0.4, 0, 1, 1];
export const E_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const noon = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d;
};
export const dayOffset = (base: Date, n: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
};
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseIso = (k: string) => new Date(`${k}T12:00:00`);
export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);
export const fmtLong = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
export const fmtShort = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
export const fmtMonth = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
export const fmtDow = new Intl.DateTimeFormat("en-US", { weekday: "long" });
export const fmtDowShort = new Intl.DateTimeFormat("en-US", { weekday: "short" });
export const fmtDayLong = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" });
export const fmtFull = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
export const fmtMon = new Intl.DateTimeFormat("en-US", { month: "short" });
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
export const hms = (s: number) => [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
export const ampm = (t: string) => {
  if (!t) return "All day";
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

export function dueLabel(t: Task, today: Date) {
  const n = t.due;
  if (n === null) return { text: "No due date", late: false };
  if (t.status === "done") return { text: fmtShort.format(dayOffset(today, n)), late: false };
  if (n < 0) return { text: `${-n}d late`, late: true };
  if (n === 0) return { text: "Today", late: true };
  if (n === 1) return { text: "Tomorrow", late: false };
  return { text: `In ${n} days`, late: false };
}

export function moveTask(list: Task[], id: string, status: Status, before: string | null) {
  const t = list.find((x) => x.id === id);
  if (!t) return list;
  const rest = list.filter((x) => x.id !== id);
  const moved = { ...t, status };
  const at = before ? rest.findIndex((x) => x.id === before) : -1;
  if (at < 0) return [...rest, moved];
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

const offsetOf = (d: string | null, today: Date) => (d ? daysBetween(today, parseIso(d)) : null);
export const toTask = (t: TaskInput, today: Date): Task => ({ ...t, due: offsetOf(t.due, today) });
export const toProject = (p: ProjectInput, i: number, today: Date): Project => ({ ...p, due: offsetOf(p.due, today), pico: PICOS[i % PICOS.length] });
export const toEvent = (e: EventInput, today: Date): CalEvent => ({ ...e, d: daysBetween(today, parseIso(e.date)) });

export function weekBars(tasks: Task[], today: Date, weekStart: 0 | 1): Bar[] {
  const lead = (today.getDay() - weekStart + 7) % 7;
  const offsets = Array.from({ length: 7 }, (_, i) => i - lead);
  const lists = offsets.map((o) => tasks.filter((t) => t.due === o));
  const max = Math.max(1, ...lists.map((l) => l.length));
  return offsets.map((o, i) => {
    const date = dayOffset(today, o);
    const list = lists[i];
    const done = list.filter((t) => t.status === "done").length;
    const future = o > 0;
    return {
      d: fmtDowShort.format(date).slice(0, 1),
      full: fmtDow.format(date),
      v: future ? Math.round((list.length / max) * 100) : list.length ? Math.round((done / list.length) * 100) : 0,
      kind: future ? "plan" : o === 0 ? "dark" : list.length && done === list.length ? "mid" : "light",
      label: future ? `${list.length} due` : `${done} of ${list.length} done`,
    };
  });
}

export const ACCENTS: { id: string; label: string; hex: string }[] = [
  { id: "#1d7347", label: "Forest", hex: "#1d7347" },
  { id: "#1f4fa8", label: "Ocean", hex: "#1f4fa8" },
  { id: "#0f766e", label: "Teal", hex: "#0f766e" },
  { id: "#b1491d", label: "Ember", hex: "#b1491d" },
];

export const TZS = ["GMT+7 · Jakarta", "GMT+0 · London", "GMT+1 · Lagos", "GMT−5 · New York"];

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const dueText = (due: number | null, today: Date) => (due === null ? "No due date" : `Due ${fmtLong.format(dayOffset(today, due))}`);

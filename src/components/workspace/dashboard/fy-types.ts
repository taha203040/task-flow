import type { LucideIcon } from "lucide-react";

export type View = "dashboard" | "inbox" | "tasks" | "calendar" | "projects" | "teams" | "settings";
export type Theme = "light" | "dark";
export type Status = "todo" | "progress" | "review" | "done";
export type Pri = "high" | "med" | "low";
export type Kind = "meeting" | "team" | "review" | "deadline" | "social";
export type TaskFilter = "all" | "mine" | "high" | "week";
export type DialogKind = "project" | "member" | "task" | "team";
/** Free-form label; "Design", "Backend", "Frontend", "QA" and "Marketing" get their own colour. */
export type Tag = string;
export type Pico = "api" | "flow" | "dash" | "speed" | "qa" | "new";

export interface PersonInput {
  id: string;
  name: string;
  /** Avatar background; picked from a palette when omitted. */
  tint?: string;
}

export interface Person {
  id: string;
  name: string;
  tint: string;
}

/** Task as the parent supplies it. Dates are ISO `YYYY-MM-DD`. */
export interface TaskInput {
  id: string;
  title: string;
  tag: Tag;
  pri: Pri;
  status: Status;
  due: string | null;
  /** Person ids. */
  who: string[];
  /** 0 to 1. */
  prog: number;
  /** Comment count. */
  notes: number;
  /** Id of the project the task belongs to. */
  project?: string;
}

export interface ProjectInput {
  id: string;
  name: string;
  due: string | null;
  status: ProjectStatus;
  description?: string;
  memberIds?: string[];
  teamId?: string;
  teamName?: string;
}

export interface MemberInput {
  id: string;
  name: string;
  tint?: string;
  task: string;
  state: "done" | "prog" | "pend";
}

export interface TeamInput {
  id: string;
  name: string;
  members: { id: string; name: string; role: string; canRemove?: boolean }[];
  /** Role of the signed-in user in this team. */
  myRole: string;
}

export interface Member extends Omit<MemberInput, "tint"> {
  tint: string;
}

export interface EventInput {
  id: string;
  /** ISO `YYYY-MM-DD`. */
  date: string;
  /** `HH:MM`, or empty for an all-day entry. */
  from: string;
  to: string;
  title: string;
  kind: Kind;
  who: string[];
}

export interface Notice {
  id: string;
  /** Person id of whoever did it, or empty. */
  who: string;
  text: string;
  /** Short age such as "5m". */
  ago: string;
  unread: boolean;
  view: View;
  /** Full ISO timestamp for the Inbox list. */
  date?: string;
  /** Project the activity belongs to, when it has one. */
  projectName?: string;
}

export interface InvitationInput {
  id: string;
  teamId?: string;
  teamName: string;
  email?: string;
  invitedBy?: string;
  role: string;
}

export type ProjectStatus = "ended" | "running" | "pending";

export interface Task extends Omit<TaskInput, "due"> {
  due: number | null;
}

export interface Project extends Omit<ProjectInput, "due"> {
  due: number | null;
  pico: Pico;
}

export interface CalEvent extends Omit<EventInput, "date"> {
  d: number;
}

export interface ProjectDashboardProps {
  /** Starting accent. Every other shade is mixed from it; Settings > Appearance can change it live. */
  accent?: string;
  /** Workspace name in the sidebar. */
  workspaceName?: string;
  /** Signed-in user, shown in the top bar. */
  userName?: string;
  userEmail?: string;
  /** Id of the signed-in user in `people`; decides what "My tasks" means. */
  currentUserId?: string;
  /** Starting theme. Settings and the top-bar toggle own it after that; a later change from the parent still applies. */
  theme?: Theme;
  className?: string;
  people?: PersonInput[];
  tasks?: TaskInput[];
  projects?: ProjectInput[];
  team?: MemberInput[];
  teams?: TeamInput[];
  events?: EventInput[];
  notices?: Notice[];
  invitations?: InvitationInput[];
  activityError?: string;
  /** Labels offered in the new-task dialog. */
  tags?: string[];
  /** Pass the creators to persist; without them new items only live in this component. */
  onTaskMove?: (id: string, status: Status) => void;
  onTaskCreate?: (v: { title: string; tag: string; pri: Pri; due: string }) => void;
  onProjectCreate?: (v: { name: string; due: string }) => void;
  /** When given, an invite button appears. Without it, adding people is hidden. */
  onMemberInvite?: (email: string, teamId?: string) => void;
  onTeamCreate?: (name: string) => void;
  onNoticesRead?: (ids: string[]) => void;
  onInboxReload?: () => void;
  onInvitationRespond?: (id: string, decision: "accept" | "decline") => void | Promise<void>;
  onMemberRemove?: (teamId: string, memberId: string) => void | Promise<void>;
  onLogTime?: (seconds: number) => void;
  /** View shown on first render; later changes to this prop still apply. */
  initialView?: View;
  /** Adds a way back to the rest of the app in the sidebar and top bar. */
  backLabel?: string;
  onBack?: () => void;
}

export interface Bar {
  d: string;
  full: string;
  v: number;
  kind: "plan" | "mid" | "light" | "dark";
  label: string;
}

export interface NavItem {
  id: View;
  label: string;
  icon: LucideIcon;
}

export interface Stats {
  total: number;
  ended: number;
  running: number;
  pending: number;
}

export interface DashProps {
  q: string;
  stats: Stats;
  projects: Project[];
  team: Member[];
  today: Date;
  elapsed: number;
  running: boolean;
  next: { e: CalEvent; date: Date } | null;
  bars: Bar[];
  canInvite: boolean;
  onTracker: (a: "toggle" | "stop") => void;
  onDialog: (k: DialogKind) => void;
  onGo: (v: View) => void;
}

export interface Field {
  name: string;
  label: string;
  type: "text" | "date" | "select";
  value: string;
  options?: string[];
  min?: string;
}

export interface Profile {
  name: string;
  email: string;
  role: string;
  tz: string;
  bio: string;
}

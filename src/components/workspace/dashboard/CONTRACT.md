# Dashboard split contract

Dependency direction: `fy-types` / `fy-utils` / `fy-styles` -> `fy-ui` -> views and shell -> `project-dashboard.tsx`.

Every view/shell module imports only from `../fy-types`, `../fy-utils`, `../fy-ui` (relative paths), plus `react`, `motion/react` and `lucide-react`. Nothing in `views/` or `shell/` imports another view/shell module. `project-dashboard.tsx` imports the modules and re-exports the public types.

## Shared leaf modules

- `fy-types.ts` — all shared types/interfaces (View, Theme, Status, Pri, Kind, TaskFilter, DialogKind, Tag, Pico, the `*Input` types, Person, Member, Notice, Task, Project, CalEvent, ProjectStatus, Bar, NavItem, Stats, DashProps, Field, Profile, ProjectDashboardProps). No runtime values.
- `fy-utils.ts` — pure helpers and constants: `STATUSES`, `KINDS`, `PRI_LABEL`, `KNOWN_TAGS`, `tagCls`, `PICOS`, `TINTS`, `NAV_GROUPS`, `NAV`, `E_OUT`, `E_P4`, `E_IN`, `E_INOUT`, `noon`, `dayOffset`, `iso`, `parseIso`, `daysBetween`, `fmtLong`, `fmtShort`, `fmtMonth`, `fmtDow`, `fmtDowShort`, `fmtDayLong`, `fmtFull`, `fmtMon`, `initials`, `hms`, `ampm`, `dueLabel`, `moveTask`, `toTask`, `toProject`, `toEvent`, `weekBars`, `ACCENTS`, `TZS`, `EMAIL_RE`, `dueText`.
- `fy-styles.ts` — `FY_CSS` (the single stylesheet string) and `fyRootClass`, `fyRootStyle` (theme/accent helpers).
- `fy-ui.tsx` — shared atoms and variants: `viewV`, `cardV`, `fileV`, `rowV`, `Logo`, `Avatar`, `Stack`, `Highlight`, `Magnetic`, `ViewHead`, `CountUp`, `Card`, `CardTitle`, `Chip`, `Seg`, `StatCard`, `Digit`, `Gauge`, `Dialog`, `StatusPill`, `Meter`, `Empty`, `Toast`.

## views/dashboard-view.tsx

Exported component: `DashboardView`

Props (identical to the source `DashProps` in `fy-types.ts`):

```ts
interface DashProps {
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
```

`BarsCard` is private to this module. Allowed fy-ui imports: `Avatar`, `Card`, `CardTitle`, `Chip`, `Digit`, `Gauge`, `Highlight`, `Magnetic`, `StatCard`, `ViewHead`, `cardV`, `fileV`, `rowV`.

## views/tasks-view.tsx

Exported component: `TasksView`

Props:

```ts
{
  q: string;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  people: Person[];
  meId: string;
  today: Date;
  fresh: Set<string>;
  onDialog: (k: DialogKind) => void;
  onToast: (m: string) => void;
}
```

`TaskBody`, `TaskCard`, `DragState` and the drag logic are private to this module. Allowed fy-ui imports: `Magnetic`, `Seg`, `Stack`, `ViewHead`, `cardV`, `fileV`.

## views/calendar-view.tsx

Exported component: `CalendarView`

Props:

```ts
{ q: string; people: Person[]; events: CalEvent[]; today: Date; weekStart: 0 | 1 }
```

Allowed fy-ui imports: `Card`, `CardTitle`, `Highlight`, `Magnetic`, `Stack`, `ViewHead`, `cardV`.

## views/projects-view.tsx

Exported component: `ProjectsView`

Props:

```ts
{
  q: string;
  projects: Project[];
  tasks: Task[];
  people: Person[];
  today: Date;
  onDialog: (k: DialogKind) => void;
}
```

`ProjectFilter` is private to this module. Allowed fy-ui imports: `Card`, `Empty`, `Highlight`, `Magnetic`, `Meter`, `Seg`, `Stack`, `StatusPill`, `ViewHead`.

## views/teams-view.tsx

Exported component: `TeamsView`

Props:

```ts
{
  q: string;
  teams: TeamInput[];
  projects: Project[];
  tasks: Task[];
  people: Person[];
  today: Date;
  canInvite: boolean;
  canCreate: boolean;
  onDialog: (k: DialogKind) => void;
  onInvite: (teamId: string) => void;
}
```

Allowed fy-ui imports: `Avatar`, `Card`, `CardTitle`, `Empty`, `Highlight`, `Magnetic`, `Meter`, `Stack`, `StatusPill`, `ViewHead`.

## views/settings-view.tsx

Exported component: `SettingsView`

Props:

```ts
interface SettingsProps {
  theme: Theme;
  onTheme: (t: Theme) => void;
  accent: string;
  onAccent: (hex: string) => void;
  weekStart: 0 | 1;
  onWeekStart: (w: 0 | 1) => void;
  profile: Profile;
  onProfile: (p: Profile) => void;
  onToast: (msg: string) => void;
}
```

`SetTab`, `SET_TABS`, `SWITCHES`, `RadioOpt`, `Radios`, `Switch` are private to this module. `ACCENTS`, `TZS`, `EMAIL_RE` come from `fy-utils`. Allowed fy-ui imports: `Avatar`, `Card`, `ViewHead`.

## shell/sidebar.tsx

Exported components: `Sidebar`, `TabBar`

Props:

```ts
// Sidebar
{ view: View; onGo: (v: View) => void; workspaceName: string; openCount: number; sprintPct: number; backLabel?: string; onBack?: () => void }
// TabBar
{ view: View; onGo: (v: View) => void; openCount: number }
```

`PHONE_IDS`, `PHONE_MAIN`, `PHONE_MORE` are private to this module. Allowed fy-ui imports: `Logo`.

## shell/tray.tsx

Exported component: `Tray`

Props:

```ts
{
  notes: Notice[];
  people: Person[];
  onRead: () => void;
  onOpen: (n: Notice) => void;
  onClose: () => void;
  invitations: InvitationInput[];
  onInvitationRespond: (id: string, decision: "accept" | "decline") => void | Promise<void>;
  onViewAll?: () => void;
  bellRef: RefObject<HTMLButtonElement | null>;
}
```

Allowed fy-ui imports: `Avatar`.

## views/inbox-view.tsx

Exported component: `InboxView`

Props:

```ts
{
  q: string;
  notices: Notice[];
  invitations: InvitationInput[];
  activityError: string;
  onReload: () => void;
  onMarkRead: () => void;
  onOpenNotice: (n: Notice) => void;
  onInvitationRespond: (id: string, decision: "accept" | "decline") => void | Promise<void>;
}
```

Allowed fy-ui imports: `Card`, `CardTitle`, `Magnetic`, `ViewHead`.

## project-dashboard.tsx (root, Phase 3)

Default export `ProjectDashboard` plus type re-exports for `board.tsx`: `ProjectDashboardProps`, `PersonInput`, `TaskInput`, `ProjectInput`, `TeamInput`, `MemberInput`, `EventInput`, `InvitationInput`, `Notice`, `Pri`, `Status`, `Kind`, `ProjectStatus`, `DashboardView`. Renders `<style>{FY_CSS}</style>` exactly once.

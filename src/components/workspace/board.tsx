import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import ProjectDashboard, {
  type DashboardView,
  type EventInput,
  type InvitationInput,
  type MemberInput,
  type Notice,
  type PersonInput,
  type Pri,
  type ProjectInput,
  type ProjectStatus,
  type Status as BoardStatus,
  type TaskInput,
  type TeamInput,
} from "./project-dashboard";
import ProtectedRoute from "@/components/Protected";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { WorkspaceProvider, useWorkspace } from "./provider";
import type { Task } from "@/lib/workspace-model";

const toBoard: Record<Task["status"], BoardStatus> = { Todo: "todo", "In Progress": "progress", "In Review": "review", Done: "done" };
const fromBoard: Record<BoardStatus, Task["status"]> = { todo: "Todo", progress: "In Progress", review: "In Review", done: "Done" };
const progress: Record<BoardStatus, number> = { todo: 0, progress: 0.5, review: 0.85, done: 1 };
const priToBoard = (p: Task["priority"]): Pri => (p === "Low" ? "low" : p === "Medium" ? "med" : "high");
const priFromBoard: Record<Pri, Task["priority"]> = { low: "Low", med: "Medium", high: "High" };
const projectStatus = (s: string): ProjectStatus => (s === "Active" ? "running" : s === "Completed" || s === "Archived" ? "ended" : "pending");
const day = (d: string) => (d ? d.slice(0, 10) : null);

function age(date: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / 60000));
  if (Number.isNaN(mins)) return "";
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
}

/** Follows the page's `dark` class, like the rest of the app. */
function usePageDark() {
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const html = document.documentElement;
    const mo = new MutationObserver(() => setDark(html.classList.contains("dark")));
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

/** Feeds the workspace's real teams, projects, tasks and activity into the dashboard. */
export function WorkspaceBoard({ initialView }: { initialView?: DashboardView }) {
  const { state, user, demo, saveTask, saveProject, saveTeam, invite, respond, member, markRead, refreshInbox, activityError } = useWorkspace();
  const navigate = useNavigate();
  const dark = usePageDark();

  const people = useMemo<PersonInput[]>(() => {
    const map = new Map<string, string>();
    for (const t of state.teams) for (const m of t.members) map.set(m.id, m.name);
    for (const t of state.tasks) if (t.assignee) map.set(t.assignee.id, t.assignee.name);
    if (user.user_id) map.set(user.user_id, user.username || user.email);
    return [...map].map(([id, name]) => ({ id, name }));
  }, [state.teams, state.tasks, user]);

  const tasks = useMemo<TaskInput[]>(
    () =>
      state.tasks.map((t) => {
        const status = toBoard[t.status] ?? "todo";
        return { id: t.id, title: t.title, tag: t.labels[0] ?? "General", pri: priToBoard(t.priority), status, due: day(t.dueDate), who: t.assigneeId ? [t.assigneeId] : [], prog: progress[status], notes: t.comments.length, project: t.projectId };
      }),
    [state.tasks],
  );

  const tags = useMemo(() => {
    const all = [...new Set(state.tasks.flatMap((t) => t.labels).filter(Boolean))];
    return all.length ? ["General", ...all.filter((l) => l !== "General")] : ["General"];
  }, [state.tasks]);

  const projects = useMemo<ProjectInput[]>(() => state.projects.map((p) => ({
        id: p.id,
        name: p.name,
        due: day(p.dueDate),
        status: projectStatus(p.status),
        description: p.description,
        memberIds: p.memberIds,
        teamId: p.teamId,
        teamName: state.teams.find((t) => t.id === p.teamId)?.name,
      })),
    [state.projects, state.teams],
  );

  const teams = useMemo<TeamInput[]>(
    () =>
      state.teams.map((t) => {
        const myRole = t.members.find((m) => m.id === user.user_id)?.role ?? "Member";
        return {
          id: t.id,
          name: t.name,
          myRole,
          members: t.members.map((m) => ({
            id: m.id,
            name: m.name,
            role: m.role,
            canRemove: m.id !== user.user_id && m.role !== "Owner" && (myRole === "Owner" || (myRole === "Admin" && m.role === "Member")),
          })),
        };
      }),
    [state.teams, user.user_id],
  );

  const team = useMemo<MemberInput[]>(() => {
    const members = new Map<string, string>();
    for (const t of state.teams) for (const m of t.members) members.set(m.id, m.name);
    const rows: MemberInput[] = [];
    for (const [id, name] of members) {
      const mine = state.tasks.filter((t) => t.assigneeId === id);
      if (!mine.length) continue;
      const open = mine.filter((t) => t.status !== "Done");
      const active = open.find((t) => t.status === "In Progress" || t.status === "In Review");
      const shown = active ?? open[0] ?? mine[0];
      rows.push({ id, name, task: shown.title, state: !open.length ? "done" : active ? "prog" : "pend" });
    }
    return rows.slice(0, 8);
  }, [state.teams, state.tasks]);

  const notices = useMemo<Notice[]>(
    () =>
      state.activity.map((a) => ({
        id: a.id,
        who: "",
        text: a.text,
        ago: age(a.date),
        unread: !a.read,
        view: "inbox",
        date: a.date,
        projectName: a.projectId ? state.projects.find((p) => p.id === a.projectId)?.name : undefined,
      })),
    [state.activity, state.projects],
  );

  const invitations = useMemo<InvitationInput[]>(
    () =>
      state.invitations
        .filter((i) => i.status === "Pending")
        .map((i) => ({
          id: i.id,
          teamId: i.teamId,
          teamName: state.teams.find((t) => t.id === i.teamId)?.name ?? "Team invitation",
          email: i.email,
          role: i.role,
        })),
    [state.invitations, state.teams],
  );

  const events = useMemo<EventInput[]>(() => [], []);

  const firstProject = state.projects.find((p) => p.status === "Active") ?? state.projects[0];

  return (
    <ProjectDashboard
      workspaceName="Tasky"
      userName={user.username}
      userEmail={user.email}
      currentUserId={user.user_id}
      theme={dark ? "dark" : "light"}
      people={people}
      tasks={tasks}
      tags={tags}
      projects={projects}
      team={team}
      teams={teams}
      events={events}
      notices={notices}
      invitations={invitations}
      activityError={activityError}
      initialView={initialView}
      onInboxReload={() => void refreshInbox()}
      onInvitationRespond={(id, decision) => respond(id, decision)}
      onMemberRemove={(teamId, memberId) => member(teamId, memberId)}
      backLabel=""
      onBack={() => void navigate({ to: "/teams" })}
      onTaskMove={(id, status) => {
        const task = state.tasks.find((t) => t.id === id);
        if (task) saveTask({ ...task, status: fromBoard[status] }).catch(() => {});
      }}
      onTaskCreate={({ title, tag, pri, due }) => {
        if (!firstProject) {
          toast.error("Create a project first, then add tasks to it.");
          return;
        }
        saveTask({
          id: demo ? crypto.randomUUID() : "",
          creatorId: user.user_id,
          projectId: firstProject.id,
          title,
          description: "",
          assigneeId: firstProject.memberIds.includes(user.user_id) ? user.user_id : "",
          status: "Todo",
          priority: priFromBoard[pri],
          dueDate: due,
          labels: tag === "General" ? [] : [tag],
          createdAt: new Date().toISOString(),
          comments: [],
          attachments: [],
        }).catch(() => {});
      }}
      onProjectCreate={({ name, due }) => {
        const teamId = state.teams[0]?.id;
        if (!teamId) {
          toast.error("Create a team first, then add projects to it.");
          return;
        }
        saveProject({
          id: crypto.randomUUID(),
          teamId,
          name,
          description: "",
          status: "Planning",
          startDate: "",
          dueDate: due,
          memberIds: state.teams[0]?.members.some((m) => m.id === user.user_id) ? [user.user_id] : [],
          icon: "Layout",
        }).catch(() => {});
      }}
      onMemberInvite={state.teams.length ? (email, teamId) => void invite(teamId ?? state.teams[0].id, email, "Member").catch(() => {}) : undefined}
      onTeamCreate={(name) => {
        saveTeam({ id: crypto.randomUUID(), name, description: "", avatar: name.slice(0, 2).toUpperCase(), members: [{ id: user.user_id, name: user.username, email: user.email, role: "Owner" }] }).catch(() => {});
      }}
      onNoticesRead={() => markRead()}
    />
  );
}

function Body({ initialView }: { initialView?: DashboardView }) {
  const { loading, error, reload } = useWorkspace();
  if (loading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground"><Spinner /></div>;
  if (error) return <div className="mx-auto mt-24 max-w-md rounded-xl border bg-card p-6 text-center"><p className="text-sm text-muted-foreground">{error}</p><Button className="mt-4" onClick={() => void reload()}>Try again</Button></div>;
  return <WorkspaceBoard initialView={initialView} />;
}

/** Full-screen board: it brings its own sidebar, so it skips the workspace shell. */
export function BoardPage({ initialView }: { initialView?: DashboardView; projectId?: string; teamId?: string } = {}) {
  return (
    <ProtectedRoute>
      <WorkspaceProvider>
        <Body initialView={initialView} />
      </WorkspaceProvider>
    </ProtectedRoute>
  );
}

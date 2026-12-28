import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import {
  acceptInvitation,
  declineInvitation,
  validateAssignment,
  type Invitation,
  type Workspace,
  type Team,
  type Project,
  type Task,
  type Member,
} from "@/lib/workspace-model";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import { normalizeTask, taskPayload, normalizeMembers, mergeMembers, taskApiError } from "@/lib/task-adapter";
import { normalizeActivity } from "@/lib/activity-adapter";

const empty: Workspace = { teams: [], projects: [], tasks: [], activity: [], invitations: [] };
type User = { user_id: string; username: string; email: string };
export type UiProjectStatus = "pending" | "running" | "ended";
type Context = {
  state: Workspace;
  user: User;
  demo: boolean;
  loading: boolean;
  error: string;
  activityError: string;
  reload: (options?: { silent?: boolean }) => Promise<void>;
  refreshInbox: () => Promise<void>;
  refreshInvitations: () => Promise<void>;
  saveTeam: (team: Team) => Promise<void>;
  saveProject: (project: Project) => Promise<void>;
  changeProjectStatus: (id: string, status: UiProjectStatus) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  editTeam: (id: string, input: { name: string; description: string }) => Promise<void>;
  removeTeam: (id: string) => Promise<void>;
  saveTask: (task: Task) => Promise<void>;
  assignmentMembers: (projectId: string) => Promise<Member[]>;
  remove: (kind: "teams" | "projects" | "tasks", id: string) => Promise<void>;
  invite: (teamId: string, email: string, role: Member["role"]) => Promise<void>;
  respond: (id: string, decision?: "accept" | "decline") => Promise<void>;
  member: (teamId: string, memberId: string, role?: Member["role"]) => Promise<void>;
  markRead: () => void;
  updateProfile: (name: string) => Promise<void>;
};
const WorkspaceContext = createContext<Context | null>(null);
const id = () => crypto.randomUUID();
const rows = (data: any, key: string): any[] =>
  Array.isArray(data) ? data : Array.isArray(data?.[key]) ? data[key] : [];
const projectPayload = (project: Project) => ({
  name: project.name,
  description: project.description,
  team_id: project.teamId,
  status: project.status,
  start_date: project.startDate || null,
  due_date: project.dueDate || null,
  member_ids: project.memberIds,
});
const statusToApi = (status: UiProjectStatus): Project["status"] =>
  status === "pending" ? "Planning" : status === "running" ? "Active" : "Completed";
const statusFromApi = (status: Project["status"]): UiProjectStatus =>
  status === "Active" ? "running" : status === "Completed" || status === "Archived" ? "ended" : "pending";
type RawInvitation = { id?: unknown; invite_id?: unknown; team_id?: unknown; invited_user_email?: string; role?: string; status?: string };
const mapInvitation = (inv: RawInvitation, fallbackEmail: string): Invitation => ({
  id: String(inv.id ?? inv.invite_id),
  teamId: String(inv.team_id),
  email: inv.invited_user_email ?? fallbackEmail,
  role: (inv.role?.toLowerCase() === "admin"
    ? "Admin"
    : inv.role?.toLowerCase() === "owner"
      ? "Owner"
      : "Member") as Member["role"],
  status: (inv.status === "pending" || !inv.status
    ? "Pending"
    : inv.status === "accepted"
      ? "Accepted"
      : "Rejected") as "Pending" | "Accepted" | "Rejected",
});
const fetchInvitations = async (fallbackEmail: string): Promise<Invitation[]> => {
  const response = await api.get("/invites/user/");
  return rows(response.data, "invites").map((inv: RawInvitation) => mapInvitation(inv, fallbackEmail));
};
const mergeInvitations = (prev: Invitation[], fetched: Invitation[], pending: Set<string>): Invitation[] => {
  const prevById = new Map(prev.map((i) => [i.id, i]));
  const merged: Invitation[] = [];
  const seen = new Set<string>();
  for (const inv of fetched) {
    const current = prevById.get(inv.id);
    if (pending.has(inv.id) && current) {
      merged.push(current);
    } else if (current && current.status === inv.status && current.role === inv.role && current.email === inv.email && current.teamId === inv.teamId) {
      merged.push(current);
    } else {
      merged.push(inv);
    }
    seen.add(inv.id);
  }
  for (const inv of prev) {
    if (pending.has(inv.id) && !seen.has(inv.id)) {
      merged.push(inv);
      seen.add(inv.id);
    }
  }
  return merged;
};
const invitationsEqual = (a: Invitation[], b: Invitation[]): boolean => {
  if (a.length !== b.length) return false;
  const prevById = new Map(a.map((i) => [i.id, i]));
  return b.every((inv) => {
    const current = prevById.get(inv.id);
    return current !== undefined && current.status === inv.status && current.role === inv.role && current.email === inv.email && current.teamId === inv.teamId;
  });
};
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [state, setState] = useState<Workspace>(empty);
  const [user, setUser] = useState<User>({ user_id: "", username: "", email: "" });
  const [demo, setDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activityError, setActivityError] = useState("");
  const reload = async (options?: { silent?: boolean }) => {
    const silent = Boolean(options?.silent);
    setDemo(false);
    if (!silent) {
      setLoading(true);
      setError("");
    }
    setActivityError("");

    try {
      const [u, ts, ps, tasks, activity] = await Promise.all([
        api.get("/users/info"),
        api.get("/teams"),
        api.get("/projects"),
        api.get("/tasks/"),
        api.get("/activity")
          .then((response) => normalizeActivity(response.data))
          .catch(() => {
            setActivityError("Could not load recent activity. Please try again.");
            return [];
          }),
      ]);

      setUser(u.data);
      const invitations = await fetchInvitations(u.data.email).catch(() => [] as Invitation[]);

      const teams = await Promise.all(
        rows(ts.data, "teams").map(async (t) => ({
          id: String(t.team_id ?? t.id),
          name: t.name,
          description: t.description ?? "",
          avatar: t.name.slice(0, 2).toUpperCase(),
          members: rows((await api.get(`/members/t/${t.team_id ?? t.id}`)).data, "members").map(
            (m) => ({
              id: String(m.user_id),
              name: m.name ?? m.username ?? m.email,
              email: m.email ?? "",
              role: (m.role?.toLowerCase() === "owner"
                ? "Owner"
                : m.role?.toLowerCase() === "admin"
                  ? "Admin"
                  : "Member") as Member["role"],
            }),
          ),
        })),
      );

      setState({
        ...empty,
        teams,
        projects: rows(ps.data, "projects").map((p) => ({
          id: String(p.project_id ?? p.id),
          teamId: String(p.team_id),
          name: p.name,
          description: p.description ?? "",
          status: p.status ?? "Planning",
          startDate: p.start_date?.slice(0, 10) ?? "",
          dueDate: p.due_date?.slice(0, 10) ?? "",
          memberIds: p.member_ids?.map(String) ?? [],
          icon: "Layout",
        })),
        tasks: rows(tasks.data, "tasks").map(normalizeTask),
        activity,
        invitations,
      });
    } catch {
      if (!silent) {
        setError(
          "Could not load your workspace. Check that the API is running and /projects is available.",
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const mountedRef = useRef(true);
  const pendingInvitesRef = useRef<Set<string>>(new Set());
  const failuresRef = useRef(0);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshInbox = async () => {
    try {
      const [invitations, activity] = await Promise.all([
        fetchInvitations(user.email).catch(() => null),
        api.get("/activity").then((response) => normalizeActivity(response.data)),
      ]);
      if (!mountedRef.current) return;
      setActivityError("");
      setState((s) => ({
        ...s,
        activity,
        invitations: invitations ? mergeInvitations(s.invitations, invitations, pendingInvitesRef.current) : s.invitations,
      }));
    } catch {
      if (!mountedRef.current) return;
      setActivityError("Could not load recent activity. Please try again.");
    }
  };

  const refreshInvitations = async (): Promise<void> => {
    if (demo || !user.user_id) return;
    try {
      const fetched = await fetchInvitations(user.email);
      if (!mountedRef.current) return;
      failuresRef.current = 0;
      setState((s) => {
        const merged = mergeInvitations(s.invitations, fetched, pendingInvitesRef.current);
        return invitationsEqual(s.invitations, merged) ? s : { ...s, invitations: merged };
      });
    } catch {
      if (!mountedRef.current) return;
      failuresRef.current += 1;
      if (failuresRef.current === 3) {
        toast.error("Could not refresh invitations. We'll keep trying.");
      }
    }
  };
  const refreshInvitationsRef = useRef(refreshInvitations);
  refreshInvitationsRef.current = refreshInvitations;

  const signedIn = Boolean(user.user_id);
  useEffect(() => {
    if (!signedIn || demo) return;
    let disposed = false;
    let timer: number | null = null;
    let inFlight = false;
    const nextDelay = () => (failuresRef.current > 0 ? 60000 : 30000);
    const schedule = (delay: number) => {
      if (disposed) return;
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        void run();
      }, delay);
    };
    const run = async () => {
      if (disposed) return;
      if (typeof document !== "undefined" && document.hidden) {
        schedule(nextDelay());
        return;
      }
      if (inFlight) {
        schedule(nextDelay());
        return;
      }
      inFlight = true;
      try {
        await refreshInvitationsRef.current();
      } finally {
        inFlight = false;
      }
      if (disposed) return;
      schedule(nextDelay());
    };
    const immediate = () => {
      if (disposed || inFlight) return;
      if (typeof document !== "undefined" && document.hidden) return;
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
      void run();
    };
    const onVisible = () => {
      if (!document.hidden) immediate();
    };
    schedule(30000);
    window.addEventListener("focus", immediate);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      disposed = true;
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener("focus", immediate);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [signedIn, demo]);

  useEffect(() => {
    void reload();
  }, []);
  const event = (s: Workspace, text: string, projectId?: string) => ({
    ...s,
    activity: [
      { id: id(), text, date: new Date().toISOString(), read: false, projectId },
      ...s.activity,
    ],
  });
  const action = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      toast.error(taskApiError(e).message);
      throw e;
    }
  };
  const value: Context = {
    state,
    user,
    demo,
    loading,
    error,
    activityError,
    reload,
    refreshInbox,
    refreshInvitations,
    saveTeam: (team) =>
      action(async () => {
        const exists = state.teams.some((t) => t.id === team.id);
        if (!demo) {
          await (exists
            ? api.put(`/teams/${team.id}`, { name: team.name, description: team.description })
            : api.post("/teams", { name: team.name, description: team.description }));
          await reload({ silent: true });
        } else
          setState((s) =>
            event(
              {
                ...s,
                teams: exists
                  ? s.teams.map((t) => (t.id === team.id ? team : t))
                  : [...s.teams, team],
              },
              `${user.username} ${exists ? "updated" : "created"} ${team.name}`,
            ),
          );
        toast.success(exists ? "Team updated" : "Team created");
      }),
    saveProject: (project) =>
      action(async () => {
        const team = state.teams.find((t) => t.id === project.teamId);
        if (!team || project.memberIds.some((mid) => !team.members.some((m) => m.id === mid)))
          throw new Error("Project members must belong to the selected team.");
        const exists = state.projects.some((p) => p.id === project.id);
        if (!demo) {
          const payload = projectPayload(project);
          await (exists
            ? api.put(`/projects/${project.id}`, payload)
            : api.post("/projects", payload));
          await reload({ silent: true });
        } else
          setState((s) =>
            event(
              {
                ...s,
                projects: exists
                  ? s.projects.map((p) => (p.id === project.id ? project : p))
                  : [...s.projects, project],
              },
              `${user.username} ${exists ? "updated" : "created"} ${project.name}`,
              project.id,
            ),
          );
        toast.success("Project saved");
      }),
    assignmentMembers: async (projectId) => {
      const project = state.projects.find(p => p.id === projectId);
      if (!project) return [];
      if (demo) return state.teams.find(t => t.id === project.teamId)?.members ?? [];
      try {
        const [projectResponse, teamResponse] = await Promise.all([
          api.get(`/projects/${projectId}/members`),
          api.get(`/members/t/${project.teamId}`),
        ]);
        return mergeMembers(normalizeMembers(projectResponse.data), normalizeMembers(teamResponse.data));
      } catch (error) {
        const failure = taskApiError(error);
        if (failure.status === 401) void navigate({ to: "/login" });
        throw failure;
      }
    },
    saveTask: (task) =>
      action(async () => {
        const previous = state.tasks.find(t => t.id === task.id);
        const exists = Boolean(previous);
        if (!demo) {
          try {
            let taskId = task.id;
            if (exists) await api.put(`/tasks/${task.id}`, taskPayload(task, previous));
            else {
              const created = await api.post("/tasks/task", taskPayload(task));
              taskId = created.data.task_id ?? created.data.task?.id;
              if (!taskId) throw new Error("The server did not return the created task id.");
            }
            const response = await api.get(`/tasks/${taskId}`);
            const saved = normalizeTask(response.data.task);
            setState(s => ({ ...s, tasks: exists ? s.tasks.map(t => t.id === taskId ? saved : t) : [...s.tasks, saved] }));
          } catch (error) {
            const failure = taskApiError(error);
            if (failure.status === 401) void navigate({ to: "/login" });
            if (failure.status === 404 && exists) setState(s => ({ ...s, tasks: s.tasks.filter(t => t.id !== task.id) }));
            throw failure;
          }
        } else {
          const draft = { ...task, id: task.id || id(), creatorId: task.creatorId ?? user.user_id };
          validateAssignment(draft, state.projects, state.teams);
          const member = state.teams.flatMap(t => t.members).find(m => m.id === draft.assigneeId);
          const saved = { ...draft, assignee: member ? { id: member.id, name: member.name } : null };
          setState(s => event({ ...s, tasks: exists ? s.tasks.map(t => t.id === task.id ? saved : t) : [...s.tasks, saved] }, `${user.username} ${exists ? "updated" : "created"} ${task.title} · ${task.status}`, task.projectId));
        }
        toast.success("Task saved");
      }),
    remove: (kind, itemId) =>
      action(async () => {
        if (!demo) {
          await api.delete(`/${kind}/${itemId}`);
          await reload({ silent: true });
        } else
          setState((s) => ({
            ...s,
            [kind]: s[kind].filter((x) => x.id !== itemId),
            projects: kind === "teams" ? s.projects.filter((p) => p.teamId !== itemId) : s.projects,
            tasks:
              kind === "tasks"
                ? s.tasks.filter((t) => t.id !== itemId)
                : kind === "projects"
                  ? s.tasks.filter((t) => t.projectId !== itemId)
                  : s.tasks.filter(
                      (t) => !s.projects.some((p) => p.id === t.projectId && p.teamId === itemId),
                    ),
          }));
        toast.success("Deleted");
      }),
    changeProjectStatus: (projectId, status) =>
      action(async () => {
        const project = state.projects.find((p) => p.id === projectId);
        if (!project) throw new Error("Project not found.");
        const next = statusToApi(status);
        /* Keep "On Hold" and "Archived" intact unless the user truly picks another status. */
        if (statusFromApi(project.status) === status) return;
        if (demo) {
          setState((s) =>
            event(
              { ...s, projects: s.projects.map((p) => (p.id === projectId ? { ...p, status: next } : p)) },
              `${user.username} updated ${project.name} · ${next}`,
              projectId,
            ),
          );
        } else {
          await api.put(`/projects/${projectId}`, projectPayload({ ...project, status: next }));
          await reload({ silent: true });
        }
        toast.success("Project updated");
      }),
    removeProject: (projectId) =>
      action(async () => {
        const project = state.projects.find((p) => p.id === projectId);
        if (!project) throw new Error("Project not found.");
        if (demo) {
          setState((s) => ({
            ...s,
            projects: s.projects.filter((p) => p.id !== projectId),
            tasks: s.tasks.filter((t) => t.projectId !== projectId),
          }));
        } else {
          await api.delete(`/projects/${projectId}`);
          await reload({ silent: true });
        }
        toast.success("Project deleted");
      }),
      // editTeam: (teamId, input) =>
      //   action(async () => {
      //     const team = state.teams.find((t) => t.id === teamId);
      //     if (!team) throw new Error("Team not found.");
      //     if (!user.user_id) throw new Error("You must be signed in to edit a team.");
      //     const me = team.members.find((m) => m.id === user.user_id);
      //     if (me?.role !== "Owner") throw new Error("Only the team owner can do this.");
      //     if (demo) {
      //       setState((s) => ({
      //         ...s,
      //         teams: s.teams.map((t) =>
      //           t.id === teamId ? { ...t, name: input.name, description: input.description } : t,
      //         ),
      //       }));
      //     } else {
      //       await api.put(`/teams/${teamId}`, {
      //         teamId,
      //         userId: user.user_id,
      //         name: input.name,
      //         description: input.description,
      //       });
      //       await reload({ silent: true });
      //     }
      //     toast.success("Team updated");
      //   }),
    removeTeam: (teamId) =>
      action(async () => {
        const team = state.teams.find((t) => t.id === teamId);
        if (!team) throw new Error("Team not found.");
        const me = team.members.find((m) => m.id === user.user_id);
        if (me?.role !== "Owner") throw new Error("Only the team owner can do this.");
        if (demo) {
          setState((s) => {
            const projectIds = new Set(
              s.projects.filter((p) => p.teamId === teamId).map((p) => p.id),
            );
            return {
              ...s,
              teams: s.teams.filter((t) => t.id !== teamId),
              projects: s.projects.filter((p) => p.teamId !== teamId),
              tasks: s.tasks.filter((t) => !projectIds.has(t.projectId)),
            };
          });
        } else {
          await api.delete(`/teams/${teamId}`);
          await reload({ silent: true });
        }
        toast.success("Team deleted");
      }),
    invite: (teamId, email, role) =>
      action(async () => {
        if (
          state.teams
            .find((t) => t.id === teamId)
            ?.members.some((m) => m.email.toLowerCase() === email.toLowerCase())
        )
          throw new Error("This person is already a member.");
        if (!demo) {
          const users = rows(
            (await api.get("/members/search", { params: { q: email } })).data,
            "users",
          );
          const invited = users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
          if (!invited) throw new Error("No registered user found with this email.");
          await api.post("/invites/", {
            teamId,
            invitedUserId: invited.user_id,
            role: role.toLowerCase(),
            invitedBy: user.user_id,
          });
        }
        setState((s) => ({
          ...s,
          invitations: [...s.invitations, { id: id(), teamId, email, role, status: "Pending" }],
        }));
        toast.success("Invitation sent");
        void refreshInvitationsRef.current();
      }),
    respond: (inviteId, decision = "accept") =>
      action(async () => {
        pendingInvitesRef.current.add(inviteId);
        try {
          if (!demo) {
            await api.patch(`/invites/${inviteId}/respond`, { action: decision === "decline" ? "declined" : "accepted" });
            await reload({ silent: true });
          } else if (decision === "decline")
            setState((s) => declineInvitation(s, inviteId));
          else
            setState((s) =>
              acceptInvitation(s, inviteId, {
                id: user.user_id,
                name: user.username,
                email: user.email,
                role: "Member",
              }),
            );
          toast.success(decision === "decline" ? "Invitation declined" : "Invitation accepted");
        } finally {
          pendingInvitesRef.current.delete(inviteId);
          void refreshInvitationsRef.current();
        }
      }),
    member: (teamId, memberId, role) =>
      action(async () => {
        const target = state.teams
          .find((t) => t.id === teamId)
          ?.members.find((m) => m.id === memberId);
        if (target?.role === "Owner")
          throw new Error("The team owner cannot be removed or demoted.");
        if (!demo) {
          await (role
            ? api.put(`/members/${teamId}/${memberId}`, { role: role.toLowerCase() })
            : api.delete(`/members/${teamId}/${memberId}`));
          await reload({ silent: true });
        } else
          setState((s) => ({
            ...s,
            teams: s.teams.map((t) =>
              t.id === teamId
                ? {
                    ...t,
                    members: role
                      ? t.members.map((m) => (m.id === memberId ? { ...m, role } : m))
                      : t.members.filter((m) => m.id !== memberId),
                  }
                : t,
            ),
            projects: role
              ? s.projects
              : s.projects.map((p) =>
                  p.teamId === teamId
                    ? { ...p, memberIds: p.memberIds.filter((mid) => mid !== memberId) }
                    : p,
                ),
            tasks: role
              ? s.tasks
              : s.tasks.map((t) =>
                  s.projects.some((p) => p.id === t.projectId && p.teamId === teamId) &&
                  t.assigneeId === memberId
                    ? { ...t, assigneeId: "" }
                    : t,
                ),
          }));
        toast.success(role ? "Role updated" : "Member removed");
      }),
    markRead: () =>
      setState((s) => ({ ...s, activity: s.activity.map((a) => ({ ...a, read: true })) })),
    updateProfile: (name) =>
      action(async () => {
        // if (!demo) throw new Error("Profile updates are not available in this server version.");
        setUser((u) => ({ ...u, username: name }));
        toast.success("Profile updated");
      }),
  };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("WorkspaceProvider is required");
  return context;
}
export function useOptionalWorkspace() {
  return useContext(WorkspaceContext);
}

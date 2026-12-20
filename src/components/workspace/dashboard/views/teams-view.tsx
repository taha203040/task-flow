import { useEffect, useState } from "react";
import { ChevronLeft, LoaderCircle, Plus, UserMinus, UserPlus } from "lucide-react";
import type { DialogKind, Person, Project, Task, TeamInput } from "../fy-types";
import { TINTS, dueText } from "../fy-utils";
import { Avatar, Card, CardTitle, Empty, Highlight, Magnetic, Meter, Stack, StatusPill, ViewHead } from "../fy-ui";
import { ConfirmDelete } from "./confirm-delete";

export function TeamsView({
  q,
  teams,
  projects,
  tasks,
  people,
  today,
  canInvite,
  canCreate,
  onDialog,
  onInvite,
  onMemberRemove,
  onTeamDelete,
}: {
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
  onMemberRemove?: (teamId: string, memberId: string) => void | Promise<void>;
  /** Delete a team (only offered to its owner). Reject to bring it back. */
  onTeamDelete?: (teamId: string) => void | Promise<void>;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);
  const [goneTeams, setGoneTeams] = useState<Set<string>>(() => new Set());
  const [deleting, setDeleting] = useState<string | null>(null);
  useEffect(() => {
    setHidden(new Set());
    setGoneTeams(new Set());
  }, [teams]);
  const visibleTeams = teams.filter((t) => !goneTeams.has(t.id));
  const open = visibleTeams.find((t) => t.id === openId) ?? null;
  const deleteTeam = (id: string) => {
    if (!onTeamDelete || deleting) return;
    setDeleting(id);
    setGoneTeams((g) => new Set(g).add(id));
    setOpenId(null);
    void Promise.resolve(onTeamDelete(id))
      .catch(() =>
        setGoneTeams((g) => {
          const next = new Set(g);
          next.delete(id);
          return next;
        }),
      )
      .finally(() => setDeleting(null));
  };
  const list = visibleTeams.filter((t) => !q || t.name.toLowerCase().includes(q) || t.members.some((m) => m.name.toLowerCase().includes(q)));
  const tint = (id: string) => people.find((p) => p.id === id)?.tint ?? TINTS[0];
  const newTeam = canCreate ? (
    <Magnetic className="fy-primary" onClick={() => onDialog("team")}>
      <Plus className="h-5 w-5" />
      New team
    </Magnetic>
  ) : null;
  const requestRemove = (teamId: string, memberId: string) => {
    if (!onMemberRemove || pendingRemove) return;
    const key = `${teamId}:${memberId}`;
    setPendingRemove(key);
    setConfirmRemove(null);
    setHidden((h) => new Set(h).add(key));
    void Promise.resolve(onMemberRemove(teamId, memberId))
      .catch(() => {
        setHidden((h) => {
          const next = new Set(h);
          next.delete(key);
          return next;
        });
      })
      .finally(() => setPendingRemove(null));
  };

  if (open) {
    const tprojects = projects.filter((p) => p.teamId === open.id);
    const visibleMembers = open.members.filter((m) => !hidden.has(`${open.id}:${m.id}`));
    return (
      <>
        <ViewHead title={open.name} sub={`${visibleMembers.length} ${visibleMembers.length === 1 ? "member" : "members"} · you are ${open.myRole.toLowerCase()}`} id="fy-h-teams">
          <Magnetic className="fy-ghost" onClick={() => setOpenId(null)}>
            <ChevronLeft className="h-5 w-5" />
            All teams
          </Magnetic>
          {canInvite ? (
            <Magnetic className="fy-primary" onClick={() => onInvite(open.id)}>
              <UserPlus className="h-5 w-5" />
              Invite member
            </Magnetic>
          ) : null}
          {onTeamDelete && open.myRole === "Owner" ? (
            <ConfirmDelete label="Delete team" question={`Delete ${open.name}?`} hint="Its projects and tasks may be removed too." busy={deleting === open.id} onConfirm={() => deleteTeam(open.id)} />
          ) : null}
        </ViewHead>
        <div className="grid gap-3 sm:gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Card label="Members">
            <CardTitle>Members</CardTitle>
            <ul className="mt-4 grid gap-4">
              {visibleMembers.map((m) => {
                const mine = tasks.filter((t) => t.who.includes(m.id));
                const done = mine.filter((t) => t.status === "done").length;
                const removeKey = `${open.id}:${m.id}`;
                return (
                  <li key={m.id} className="flex flex-wrap items-center gap-3.5">
                    <Avatar name={m.name} tint={tint(m.id)} size={42} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[15px] font-medium">{m.name}</span>
                        <span className="flex-none rounded-full bg-[var(--fy-soft)] px-2 py-[2px] text-[11px] font-semibold text-[var(--fy-text)]">{m.role}</span>
                      </span>
                      <span className="mt-1.5 flex items-center gap-3">
                        <span className="min-w-0 flex-1">
                          <Meter value={mine.length ? done / mine.length : 0} label={`${m.name} tasks completed`} />
                        </span>
                        <span className="flex-none text-xs text-[var(--fy-faint)]">{mine.length - done} open</span>
                      </span>
                    </span>
                    {onMemberRemove && m.canRemove ? (
                      confirmRemove === removeKey ? (
                        <span className="flex flex-none items-center gap-1.5 rounded-full bg-[var(--fy-rose-bg)] p-1 pl-2.5">
                          <span className="text-[12px] font-semibold text-[var(--fy-rose)]">Remove?</span>
                          <button
                            type="button"
                            onClick={() => requestRemove(open.id, m.id)}
                            disabled={pendingRemove !== null}
                            className="fy-focus inline-flex h-8 items-center justify-center gap-1 rounded-full bg-[var(--fy-rose)] px-3 text-[12px] font-semibold text-[var(--fy-100)] disabled:opacity-50"
                          >
                            {pendingRemove === removeKey ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : null}
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemove(null)}
                            disabled={pendingRemove !== null}
                            className="fy-focus h-8 rounded-full bg-card px-3 text-[12px] font-semibold text-[var(--fy-text)] disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Remove ${m.name}`}
                          onClick={() => setConfirmRemove(removeKey)}
                          disabled={pendingRemove !== null}
                          className="fy-focus grid h-11 w-11 flex-none place-items-center rounded-full text-muted-foreground transition-colors hover:bg-[var(--fy-rose-bg)] hover:text-[var(--fy-rose)] disabled:opacity-50"
                        >
                          <UserMinus className="h-[18px] w-[18px]" aria-hidden="true" />
                        </button>
                      )
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </Card>
          <Card label="Team projects">
            <CardTitle>Projects</CardTitle>
            <ul className="mt-4 grid gap-3.5">
              {tprojects.map((p) => (
                <li key={p.id} className="flex items-center gap-3.5">
                  <span aria-hidden="true" className={`fy-pico fy-pico-${p.pico}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{p.name}</span>
                    <span className="block text-xs text-[var(--fy-faint)]">{dueText(p.due, today)}</span>
                  </span>
                  <StatusPill s={p.status} />
                </li>
              ))}
            </ul>
            {tprojects.length === 0 ? <p className="mt-3 text-[13.5px] text-[var(--fy-faint)]">No projects in this team yet.</p> : null}
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <ViewHead title="Teams" sub="The people you work with and what they are shipping." id="fy-h-teams">
        {newTeam}
      </ViewHead>
      {list.length === 0 ? (
        <Empty text={q ? "No teams match your search." : "No teams yet."} action={!q && canCreate ? "New team" : undefined} onAction={() => onDialog("team")} />
      ) : (
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => {
            const pc = projects.filter((p) => p.teamId === t.id).length;
            return (
              <Card key={t.id} as="article" lift label={t.name}>
                <button type="button" onClick={() => setOpenId(t.id)} className="fy-focus block w-full rounded-[14px] text-left">
                  <span className="flex items-center gap-3">
                    <span className="min-w-0 flex-1 truncate text-[17px] font-semibold tracking-[-0.01em]">
                      <Highlight text={t.name} q={q} />
                    </span>
                    <span className="flex-none rounded-full bg-[var(--fy-soft)] px-2.5 py-[3px] text-[11.5px] font-semibold text-[var(--fy-text)]">{t.myRole}</span>
                  </span>
                  <span className="mt-1.5 block text-[13px] text-[var(--fy-faint)]">
                    {t.members.length} {t.members.length === 1 ? "member" : "members"} · {pc} {pc === 1 ? "project" : "projects"}
                  </span>
                  <span className="mt-4 block">
                    <Stack ids={t.members.map((m) => m.id)} people={people} size={32} />
                  </span>
                </button>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

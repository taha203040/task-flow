import { useEffect, useState, type FormEvent } from "react";
import { Check, ChevronLeft, LoaderCircle, Pencil, Plus, Trash2, UserMinus, UserPlus, X } from "lucide-react";
import type { DialogKind, Person, Project, Task, TeamInput } from "../fy-types";
import { TINTS, dueText } from "../fy-utils";
import { Avatar, Card, CardTitle, Empty, Highlight, Magnetic, Meter, Stack, StatusPill, ViewHead } from "../fy-ui";
import { ConfirmDelete } from "./confirm-delete";
import { useOptionalWorkspace } from "../../provider";

const inputCls =
  "w-full rounded-xl border-[1.5px] border-border bg-muted px-3.5 text-[15px] text-foreground outline-none transition-[border-color,box-shadow] focus-visible:border-[var(--fy-600)] focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,var(--fy-600)_20%,transparent)]";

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
  onTeamEdit,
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
  /** Edit a team (only offered to its owner). Reject to keep the old values. */
  onTeamEdit?: (id: string, patch: { name: string; description: string }) => void | Promise<void>;
  /** Delete a team (only offered to its owner). Reject to bring it back. */
  onTeamDelete?: (teamId: string) => void | Promise<void>;
}) {
  const ws = useOptionalWorkspace();
  const teamEdit = onTeamEdit ?? ws?.editTeam;
  const teamDelete = onTeamDelete ?? ws?.removeTeam;

  const [openId, setOpenId] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);
  const [goneTeams, setGoneTeams] = useState<Set<string>>(() => new Set());
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setHidden(new Set());
    setGoneTeams(new Set());
  }, [teams]);
  const visibleTeams = teams.filter((t) => !goneTeams.has(t.id));
  const open = visibleTeams.find((t) => t.id === openId) ?? null;
  const descriptionFor = (team: TeamInput) =>
    ws?.state.teams.find((t) => t.id === team.id)?.description ?? "";
  const deleteTeam = (id: string) => {
    if (!teamDelete || deleting) return;
    setDeleting(id);
    setConfirmDeleteId(null);
    setGoneTeams((g) => new Set(g).add(id));
    setOpenId(null);
    setEditing(false);
    void Promise.resolve(teamDelete(id))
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
  const startEdit = (team: TeamInput) => {
    setName(team.name);
    setDescription(descriptionFor(team));
    setNameError("");
    setDescriptionError("");
    setFormError("");
    setEditing(true);
  };
  const cancelEdit = () => {
    setEditing(false);
    setNameError("");
    setDescriptionError("");
    setFormError("");
  };
  const openTeam = (team: TeamInput, edit = false) => {
    setConfirmDeleteId(null);
    if (edit) startEdit(team);
    else cancelEdit();
    setOpenId(team.id);
  };
  const saveEdit = () => {
    if (!open || !teamEdit || saving) return;
    const nextName = name.trim();
    const nextDescription = description.trim();
    let valid = true;
    if (!nextName) {
      setNameError("Give the team a name.");
      valid = false;
    } else if (nextName.length > 60) {
      setNameError("Team name must be 60 characters or fewer.");
      valid = false;
    } else {
      setNameError("");
    }
    if (nextDescription.length > 200) {
      setDescriptionError("Description must be 200 characters or fewer.");
      valid = false;
    } else {
      setDescriptionError("");
    }
    if (!valid) return;
    setSaving(true);
    setFormError("");
    void Promise.resolve(teamEdit(open.id, { name: nextName, description: nextDescription }))
      .then(() => setEditing(false))
      .catch((error) => setFormError(error instanceof Error ? error.message : "Could not update the team."))
      .finally(() => setSaving(false));
  };
  const submitEdit = (e: FormEvent) => {
    e.preventDefault();
    saveEdit();
  };

  if (open) {
    const tprojects = projects.filter((p) => p.teamId === open.id);
    const visibleMembers = open.members.filter((m) => !hidden.has(`${open.id}:${m.id}`));
    const isOwner = open.myRole === "Owner";
    return (
      <>
        {/* Editing form (shown only when opening a team edit via the Edit button) */}
        {editing ? (
          <Card label="Edit team" className="mb-5 sm:mb-6">
            <form onSubmit={submitEdit} noValidate className="grid gap-4">
              <CardTitle>Edit team</CardTitle>
              <label className="grid gap-1.5 text-[13.5px] font-medium text-muted-foreground">
                Name
                <input
                  type="text"
                  value={name}
                  maxLength={60}
                  autoFocus
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={nameError ? "team-name-error" : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError("");
                  }}
                  className={`${inputCls} h-12`}
                />
                {nameError ? (
                  <span id="team-name-error" role="alert" aria-live="polite" className="text-[12px] font-medium text-[var(--fy-rose)]">
                    {nameError}
                  </span>
                ) : null}
              </label>
              <label className="grid gap-1.5 text-[13.5px] font-medium text-muted-foreground">
                <span>
                  Description <span className="font-normal text-[var(--fy-faint)]">{description.length}/200</span>
                </span>
                <textarea
                  value={description}
                  maxLength={200}
                  rows={3}
                  aria-invalid={descriptionError ? true : undefined}
                  aria-describedby={descriptionError ? "team-desc-error" : undefined}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (descriptionError) setDescriptionError("");
                  }}
                  className={`${inputCls} min-h-[96px] resize-y py-3`}
                />
                {descriptionError ? (
                  <span id="team-desc-error" role="alert" aria-live="polite" className="text-[12px] font-medium text-[var(--fy-rose)]">
                    {descriptionError}
                  </span>
                ) : null}
              </label>
              {formError ? (
                <p role="alert" aria-live="polite" className="text-[13px] font-medium text-[var(--fy-rose)]">
                  {formError}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center gap-2.5">
                <Magnetic className="fy-primary" onClick={saveEdit}>
                  {saving ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Check className="h-5 w-5" aria-hidden="true" />}
                  Save
                </Magnetic>
                <Magnetic className="fy-ghost" onClick={cancelEdit}>
                  <X className="h-5 w-5" aria-hidden="true" />
                  Cancel
                </Magnetic>
              </div>
            </form>
          </Card>
        ) : (
          /* Team detail header with navigation and owner-only actions */
          <ViewHead title={open.name} sub={`${visibleMembers.length} ${visibleMembers.length === 1 ? "member" : "members"} · you are ${open.myRole.toLowerCase()}`} id="fy-h-teams">
            <Magnetic className="fy-ghost" onClick={() => { setOpenId(null); cancelEdit(); setConfirmDeleteId(null); }}>
              <ChevronLeft className="h-5 w-5" />
              All teams
            </Magnetic>
            {canInvite ? (
              <Magnetic className="fy-primary" onClick={() => onInvite(open.id)}>
                <UserPlus className="h-5 w-5" />
                Invite member
              </Magnetic>
            ) : null}
            {/* Edit team is only available to the team owner */}
            {isOwner && teamEdit ? (
              <Magnetic className="fy-ghost" onClick={() => startEdit(open)}>
                <Pencil className="h-5 w-5" aria-hidden="true" />
                Edit team
              </Magnetic>
            ) : null}
            {/* Delete team is only available to the team owner */}
            {isOwner && teamDelete ? (
              <ConfirmDelete label="Delete team" question={`Delete ${open.name}?`} hint="Its projects and tasks may be removed too." busy={deleting === open.id} onConfirm={() => deleteTeam(open.id)} />
            ) : null}
          </ViewHead>
        )}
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
            const isOwner = t.myRole === "Owner";
            const isDeleting = deleting === t.id;
            const showActions = isOwner && (teamEdit || teamDelete);
            return (
              <Card key={t.id} as="article" lift label={t.name}>
                <div className="flex items-start gap-2">
                  <button type="button" onClick={() => openTeam(t)} className="fy-focus block min-w-0 flex-1 rounded-[14px] text-left">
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
                  {showActions ? (
                    <div className="flex flex-none items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      {confirmDeleteId === t.id ? (
                        <span role="alertdialog" aria-label={`Delete ${t.name}?`} className="flex flex-wrap items-center justify-end gap-1.5 rounded-[18px] bg-[var(--fy-rose-bg)] p-1.5 pl-3" onClick={(e) => e.stopPropagation()}>
                          <span className="text-[12px] font-semibold text-[var(--fy-rose)]">Delete?</span>
                          <button
                            type="button"
                            disabled={deleting !== null}
                            onClick={() => deleteTeam(t.id)}
                            className="fy-focus inline-flex h-9 items-center gap-1 rounded-full bg-[var(--fy-rose)] px-3 text-[12px] font-semibold text-[var(--fy-100)] disabled:opacity-50"
                          >
                            {isDeleting ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
                            Confirm
                          </button>
                          <button
                            type="button"
                            autoFocus
                            disabled={deleting !== null}
                            onClick={() => setConfirmDeleteId(null)}
                            className="fy-focus h-9 rounded-full bg-card px-3 text-[12px] font-semibold text-[var(--fy-text)] disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <>
                          {teamEdit ? (
                            <button
                              type="button"
                              aria-label={`Edit ${t.name}`}
                              disabled={deleting !== null}
                              onClick={() => openTeam(t, true)}
                              className="fy-focus grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-[var(--fy-soft)] hover:text-foreground disabled:opacity-50"
                            >
                              <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
                            </button>
                          ) : null}
                          {teamDelete ? (
                            <button
                              type="button"
                              aria-label={`Delete ${t.name}`}
                              disabled={deleting !== null}
                              onClick={() => setConfirmDeleteId(t.id)}
                              className="fy-focus grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-[var(--fy-rose-bg)] hover:text-[var(--fy-rose)] disabled:opacity-50"
                            >
                              <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                            </button>
                          ) : null}
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

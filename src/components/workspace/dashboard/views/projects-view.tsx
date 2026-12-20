import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Plus } from "lucide-react";
import type { DialogKind, Person, Project, ProjectStatus, Task } from "../fy-types";
import { STATUSES, dueLabel, dueText, tagCls } from "../fy-utils";
import { Card, Empty, Highlight, Magnetic, Meter, Seg, Stack, StatusPill, ViewHead } from "../fy-ui";
import { ConfirmDelete } from "./confirm-delete";

type ProjectFilter = "all" | ProjectStatus;

const STATUS_OPTIONS: { id: ProjectStatus; label: string }[] = [
  { id: "pending", label: "Pending" },
  { id: "running", label: "Active" },
  { id: "ended", label: "Completed" },
];

export function ProjectsView({
  q,
  projects: source,
  tasks,
  people,
  today,
  onDialog,
  onStatusChange,
  onDelete,
}: {
  q: string;
  projects: Project[];
  tasks: Task[];
  people: Person[];
  today: Date;
  onDialog: (k: DialogKind) => void;
  /** Persist a status change. Reject to roll the change back. */
  onStatusChange?: (id: string, status: ProjectStatus) => void | Promise<void>;
  /** Delete a project. Reject to bring it back. */
  onDelete?: (id: string) => void | Promise<void>;
}) {
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [override, setOverride] = useState<Record<string, ProjectStatus>>({});
  const [gone, setGone] = useState<Set<string>>(() => new Set());
  const [busy, setBusy] = useState<string | null>(null);
  /* Whatever the parent sends next is the truth again. */
  useEffect(() => {
    setOverride({});
    setGone(new Set());
  }, [source]);
  const projects = useMemo(() => source.filter((p) => !gone.has(p.id)).map((p) => (override[p.id] ? { ...p, status: override[p.id] } : p)), [source, override, gone]);
  const open = projects.find((p) => p.id === openId) ?? null;
  const changeStatus = (p: Project, status: ProjectStatus) => {
    if (!onStatusChange || busy || status === p.status) return;
    setBusy(p.id);
    setOverride((o) => ({ ...o, [p.id]: status }));
    void Promise.resolve(onStatusChange(p.id, status))
      .catch(() =>
        setOverride((o) => {
          const next = { ...o };
          delete next[p.id];
          return next;
        }),
      )
      .finally(() => setBusy(null));
  };
  const remove = (p: Project) => {
    if (!onDelete || busy) return;
    setBusy(p.id);
    setGone((g) => new Set(g).add(p.id));
    setOpenId(null);
    void Promise.resolve(onDelete(p.id))
      .catch(() =>
        setGone((g) => {
          const next = new Set(g);
          next.delete(p.id);
          return next;
        }),
      )
      .finally(() => setBusy(null));
  };
  const count = (id: string) => {
    const l = tasks.filter((t) => t.project === id);
    const done = l.filter((t) => t.status === "done").length;
    return { total: l.length, done, open: l.length - done };
  };
  const list = projects.filter((p) => (filter === "all" || p.status === filter) && (!q || `${p.name} ${p.teamName ?? ""}`.toLowerCase().includes(q)));
  const n = (s: ProjectFilter) => (s === "all" ? projects.length : projects.filter((p) => p.status === s).length);

  if (open) {
    const c = count(open.id);
    const ptasks = tasks.filter((t) => t.project === open.id);
    return (
      <>
        <ViewHead title={open.name} sub={open.description || "No description yet."} id="fy-h-projects">
          <Magnetic className="fy-ghost" onClick={() => setOpenId(null)}>
            <ChevronLeft className="h-5 w-5" />
            All projects
          </Magnetic>
          {onDelete ? <ConfirmDelete label="Delete project" question={`Delete ${open.name}?`} hint="Its tasks may be removed too." busy={busy === open.id} onConfirm={() => remove(open)} /> : null}
        </ViewHead>
        <div className="grid gap-3 sm:gap-4">
          <Card label="Project summary">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <StatusPill s={open.status} />
              {onStatusChange ? <Seg<ProjectStatus> id="proj-status" label="Project status" value={open.status} onChange={(s) => changeStatus(open, s)} options={STATUS_OPTIONS} /> : null}
              <span className="text-[14px] text-muted-foreground">{dueText(open.due, today)}</span>
              {open.teamName ? <span className="text-[14px] text-muted-foreground">Team: {open.teamName}</span> : null}
              <span className="ml-auto">
                <Stack ids={open.memberIds ?? []} people={people} />
              </span>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <Meter value={c.total ? c.done / c.total : 0} label="Tasks completed" />
              </div>
              <span className="flex-none text-[13.5px] font-medium">
                {c.done} of {c.total} done
              </span>
            </div>
          </Card>
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-4">
            {STATUSES.map((s) => {
              const col = ptasks.filter((t) => t.status === s.id);
              return (
                <Card key={s.id} label={s.label}>
                  <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                    <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: s.dot }} />
                    {s.label}
                    <span className="font-medium text-[var(--fy-faint)]">{col.length}</span>
                  </h2>
                  <ul className="mt-3 grid gap-2.5">
                    {col.map((t) => {
                      const d = dueLabel(t, today);
                      return (
                        <li key={t.id} className="rounded-[14px] bg-muted p-3">
                          <p className="text-[14px] font-medium leading-[1.3]">{t.title}</p>
                          <p className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                            <span className={`rounded-full px-2 py-[2px] font-semibold ${tagCls(t.tag)}`}>{t.tag}</span>
                            <span className={d.late ? "text-[var(--fy-rose)]" : "text-[var(--fy-faint)]"}>{d.text}</span>
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                  {col.length === 0 ? <p className="mt-3 text-[13px] text-[var(--fy-faint)]">Nothing here</p> : null}
                </Card>
              );
            })}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <ViewHead title="Projects" sub="Every project across your teams, with live progress." id="fy-h-projects">
        <Magnetic className="fy-primary" onClick={() => onDialog("project")}>
          <Plus className="h-5 w-5" />
          New project
        </Magnetic>
      </ViewHead>
      <div className="mb-4 px-1 sm:px-0">
        <Seg<ProjectFilter>
          id="proj-filter"
          label="Filter projects"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "all", label: `All ${n("all")}` },
            { id: "running", label: `Active ${n("running")}` },
            { id: "pending", label: `Pending ${n("pending")}` },
            { id: "ended", label: `Completed ${n("ended")}` },
          ]}
        />
      </div>
      {list.length === 0 ? (
        <Empty text={q || filter !== "all" ? "No projects match." : "No projects yet."} action={!q && filter === "all" ? "New project" : undefined} onAction={() => onDialog("project")} />
      ) : (
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const c = count(p.id);
            return (
              <Card key={p.id} as="article" lift label={p.name}>
                <button type="button" onClick={() => setOpenId(p.id)} className="fy-focus block w-full rounded-[14px] text-left">
                  <span className="flex items-center gap-3">
                    <span aria-hidden="true" className={`fy-pico fy-pico-${p.pico}`} />
                    <span className="min-w-0 flex-1 truncate text-[16px] font-semibold tracking-[-0.01em]">
                      <Highlight text={p.name} q={q} />
                    </span>
                    <StatusPill s={p.status} />
                  </span>
                  <span className="mt-1.5 block text-[13px] text-[var(--fy-faint)]">
                    {dueText(p.due, today)}
                    {p.teamName ? ` · ${p.teamName}` : ""}
                  </span>
                  <span className="mt-4 block">
                    <Meter value={c.total ? c.done / c.total : 0} label={`${p.name} progress`} />
                  </span>
                  <span className="mt-3 flex items-center justify-between gap-3">
                    <Stack ids={p.memberIds ?? []} people={people} size={28} />
                    <span className="text-[13px] font-medium text-muted-foreground">{c.open} open · {c.done} done</span>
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

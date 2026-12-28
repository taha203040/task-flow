import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, LoaderCircle, Plus, Trash2 } from "lucide-react";
import type { DialogKind, Person, Project, ProjectStatus, Task } from "../fy-types";
import { STATUSES, dueLabel, dueText, tagCls } from "../fy-utils";
import { Card, Empty, Highlight, Magnetic, Meter, Seg, Stack, StatusPill, ViewHead } from "../fy-ui";
import { ConfirmDelete } from "./confirm-delete";
import { useOptionalWorkspace } from "../../provider";

type ProjectFilter = "all" | ProjectStatus;

const STATUS_OPTIONS: { id: ProjectStatus; label: string }[] = [
  { id: "pending", label: "Pending" },
  { id: "running", label: "Active" },
  { id: "ended", label: "Completed" },
];

type Busy = { id: string; kind: "status" | "delete" } | null;

function StatusMenu({
  project,
  busy,
  disabled,
  onSelect,
}: {
  project: Project;
  busy: boolean;
  disabled: boolean;
  onSelect: (status: ProjectStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const currentIndex = Math.max(
    0,
    STATUS_OPTIONS.findIndex((o) => o.id === project.status),
  );
  const current = STATUS_OPTIONS[currentIndex];

  const closeAndFocus = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const choose = (status: ProjectStatus) => {
    closeAndFocus();
    if (status !== project.status) onSelect(status);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeAndFocus();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const dir = e.key === "ArrowDown" ? 1 : -1;
        setActive((a) => (a + dir + STATUS_OPTIONS.length) % STATUS_OPTIONS.length);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (disabled) return;
        const opt = STATUS_OPTIONS[active];
        if (opt) choose(opt.id);
      }
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (listRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, active, disabled, project.status, onSelect]);

  useEffect(() => {
    if (open) optionRefs.current[active]?.focus();
  }, [open, active]);

  useEffect(() => {
    if (open) setActive(currentIndex);
  }, [open, currentIndex]);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Change status for ${project.name}`}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="fy-focus inline-flex h-8 items-center gap-1 rounded-full bg-card px-2.5 text-[12px] font-semibold text-foreground shadow-[inset_0_0_0_1px_var(--fy-line)] transition-colors hover:bg-[var(--fy-soft)] disabled:opacity-50"
      >
        {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
        {current.label}
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
      </button>
      {open ? (
        <div
          ref={listRef}
          role="listbox"
          aria-label={`Status for ${project.name}`}
          className="absolute right-0 top-[calc(100%+6px)] z-30 w-max min-w-[140px] rounded-[16px] bg-card p-1.5 shadow-[var(--fy-pop)]"
          onClick={(e) => e.stopPropagation()}
        >
          {STATUS_OPTIONS.map((o, i) => {
            const selected = o.id === project.status;
            return (
              <button
                key={o.id}
                ref={(el) => {
                  optionRefs.current[i] = el;
                }}
                type="button"
                role="option"
                aria-selected={selected}
                tabIndex={i === active ? 0 : -1}
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  choose(o.id);
                }}
                onMouseEnter={() => setActive(i)}
                className={`fy-focus block w-full rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors disabled:opacity-50 ${
                  selected
                    ? "bg-[var(--fy-soft)] text-foreground"
                    : "text-muted-foreground hover:bg-[var(--fy-soft)] hover:text-foreground"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function CardDelete({
  name,
  busy,
  disabled,
  onConfirm,
}: {
  name: string;
  busy: boolean;
  disabled: boolean;
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button
        type="button"
        aria-label={`Delete ${name}`}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          setAsking(true);
        }}
        className="fy-focus grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-[var(--fy-rose-bg)] hover:text-[var(--fy-rose)] disabled:opacity-50"
      >
        <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>
    );
  }
  return (
    <span
      role="alertdialog"
      aria-label={`Delete ${name}?`}
      className="flex items-center gap-1.5 rounded-full bg-[var(--fy-rose-bg)] p-1 pl-2.5"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="text-[12px] font-semibold text-[var(--fy-rose)]">Delete?</span>
      <button
        type="button"
        disabled={busy || disabled}
        onClick={() => onConfirm()}
        className="fy-focus inline-flex h-9 items-center gap-1 rounded-full bg-[var(--fy-rose)] px-3 text-[12px] font-semibold text-[var(--fy-100)] disabled:opacity-50"
      >
        {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
        Confirm
      </button>
      <button
        type="button"
        autoFocus
        disabled={busy}
        onClick={() => setAsking(false)}
        className="fy-focus h-9 rounded-full bg-card px-3 text-[12px] font-semibold text-[var(--fy-text)] disabled:opacity-50"
      >
        Cancel
      </button>
    </span>
  );
}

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
  const ws = useOptionalWorkspace();
  const statusHandler = onStatusChange ?? ws?.changeProjectStatus;
  const deleteHandler = onDelete ?? ws?.removeProject;

  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [override, setOverride] = useState<Record<string, ProjectStatus>>({});
  const [gone, setGone] = useState<Set<string>>(() => new Set());
  const [busy, setBusy] = useState<Busy>(null);
  /* Whatever the parent sends next is the truth again. */
  useEffect(() => {
    setOverride({});
    setGone(new Set());
  }, [source]);
  const projects = useMemo(() => source.filter((p) => !gone.has(p.id)).map((p) => (override[p.id] ? { ...p, status: override[p.id] } : p)), [source, override, gone]);
  const open = projects.find((p) => p.id === openId) ?? null;
  const changeStatus = (p: Project, status: ProjectStatus) => {
    if (!statusHandler || busy || status === p.status) return;
    setBusy({ id: p.id, kind: "status" });
    setOverride((o) => ({ ...o, [p.id]: status }));
    void Promise.resolve(statusHandler(p.id, status))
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
    if (!deleteHandler || busy) return;
    setBusy({ id: p.id, kind: "delete" });
    setGone((g) => new Set(g).add(p.id));
    setOpenId((cur) => (cur === p.id ? null : cur));
    void Promise.resolve(deleteHandler(p.id))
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
          {deleteHandler ? <ConfirmDelete label="Delete project" question={`Delete ${open.name}?`} hint="Its tasks may be removed too." busy={busy?.id === open.id && busy.kind === "delete"} onConfirm={() => remove(open)} /> : null}
        </ViewHead>
        <div className="grid gap-3 sm:gap-4">
          <Card label="Project summary">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <StatusPill s={open.status} />
              <span className="text-[14px] text-muted-foreground">{dueText(open.due, today)}</span>
              {open.teamName ? <span className="text-[14px] text-muted-foreground">Team: {open.teamName}</span> : null}
              <span className="ml-auto">
                <Stack ids={open.memberIds ?? []} people={people} />
              </span>
            </div>
            {statusHandler ? (
              <div className="mt-3 flex items-center gap-2">
                <Seg<ProjectStatus> id="proj-status" label="Project status" value={open.status} onChange={(s) => changeStatus(open, s)} options={STATUS_OPTIONS} />
                {busy !== null && busy.id === open.id && busy.kind === "status" ? (
                  <LoaderCircle className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden="true" />
                ) : null}
              </div>
            ) : null}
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
            const isBusy = busy !== null && busy.id === p.id;
            const busyKind = isBusy && busy !== null ? busy.kind : null;
            return (
              <Card key={p.id} as="article" lift label={p.name}>
                <div className="flex items-start gap-2">
                  <button type="button" onClick={() => setOpenId(p.id)} className="fy-focus block min-w-0 flex-1 rounded-[14px] text-left">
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
                  {statusHandler || deleteHandler ? (
                    <div className="flex flex-none items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      {statusHandler ? (
                        <StatusMenu
                          project={p}
                          busy={busyKind === "status"}
                          disabled={busy !== null}
                          onSelect={(status) => changeStatus(p, status)}
                        />
                      ) : null}
                      {deleteHandler ? (
                        <CardDelete
                          name={p.name}
                          busy={busyKind === "delete"}
                          disabled={busy !== null}
                          onConfirm={() => remove(p)}
                        />
                      ) : null}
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

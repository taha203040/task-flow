import { useEffect, useRef, useState, type Dispatch, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type SetStateAction } from "react";
import { AnimatePresence, animate, motion, useAnimate, useMotionValue, useReducedMotion } from "motion/react";
import { Clock, Ellipsis, Flag, MessageSquare, Plus } from "lucide-react";
import type { DialogKind, Person, Status, Task, TaskFilter } from "../fy-types";
import { E_INOUT, E_OUT, PRI_LABEL, STATUSES, dueLabel, moveTask, tagCls } from "../fy-utils";
import { Magnetic, Seg, Stack, ViewHead, cardV, fileV } from "../fy-ui";

function TaskBody({ t, people, today, menu }: { t: Task; people: Person[]; today: Date; menu?: ReactNode }) {
  const due = dueLabel(t, today);
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-[3px] text-[11.5px] font-semibold ${tagCls(t.tag)}`}>{t.tag}</span>
        <span className={`inline-flex items-center gap-1 text-[11.5px] font-semibold ${t.pri === "high" ? "text-[var(--fy-rose)]" : t.pri === "med" ? "text-[var(--fy-amber)]" : "text-muted-foreground"}`}>
          <Flag className="h-[13px] w-[13px]" />
          {PRI_LABEL[t.pri]}
        </span>
        {menu}
      </div>
      <p className={`mb-3 mt-2.5 text-[14.5px] font-semibold leading-[1.35] tracking-[-0.01em] ${t.status === "done" ? "text-muted-foreground line-through decoration-[var(--fy-hatch)]" : ""}`}>{t.title}</p>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div className="h-full origin-left rounded-full bg-[var(--fy-600)]" initial={false} animate={{ scaleX: t.prog }} transition={{ duration: 0.7, ease: E_OUT }} />
      </div>
      <div className="mt-3 flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
        <span className={`inline-flex items-center gap-1 ${due.late ? "font-semibold text-[var(--fy-rose)]" : ""}`}>
          <Clock className="h-3.5 w-3.5" />
          {due.text}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageSquare className="h-3.5 w-3.5" />
          {t.notes}
        </span>
        <span className="ml-auto">
          <Stack ids={t.who} people={people} />
        </span>
      </div>
    </>
  );
}

function TaskCard({
  t,
  people,
  today,
  placeholder,
  fresh,
  celebrate,
  menuOpen,
  onMenu,
  onMove,
  onPointerDown,
}: {
  t: Task;
  people: Person[];
  today: Date;
  placeholder: boolean;
  fresh: boolean;
  celebrate: boolean;
  menuOpen: boolean;
  onMenu: (open: boolean) => void;
  onMove: (s: Status) => void;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
}) {
  const [scope, run] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (celebrate && !reduce && scope.current) run(scope.current, { scale: [1, 1.025, 1] }, { duration: 0.5, ease: E_INOUT });
  }, [celebrate, reduce, run, scope]);

  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const away = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !btnRef.current?.contains(e.target as Node)) onMenu(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onMenu(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [menuOpen, onMenu]);

  const menu = (
    <button
      ref={btnRef}
      type="button"
      aria-label={`Move “${t.title}”`}
      aria-haspopup="menu"
      aria-expanded={menuOpen}
      onClick={() => onMenu(!menuOpen)}
      className="fy-focus ml-auto grid h-[30px] w-[30px] place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <Ellipsis className="h-[18px] w-[18px]" />
    </button>
  );

  return (
    <motion.article
      layout
      data-fy-task={t.id}
      initial={fresh ? { opacity: 0, y: -16, scale: 0.95 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ layout: { type: "spring", bounce: 0, duration: 0.45 }, default: { type: "spring", bounce: 0, duration: 0.45 } }}
      onPointerDown={onPointerDown}
      className={`relative select-none rounded-2xl ${menuOpen ? "z-20" : "z-0"} ${
        placeholder ? "bg-transparent shadow-[inset_0_0_0_1.5px_var(--fy-400)]" : "cursor-grab bg-card shadow-[var(--fy-shadow)] active:cursor-grabbing"
      }`}
    >
      {placeholder ? <div aria-hidden="true" className="absolute inset-0 rounded-2xl bg-[var(--fy-soft)] opacity-60" /> : null}
      <div ref={scope} className={`px-3.5 pb-3 pt-3.5 ${placeholder ? "invisible" : ""}`}>
        <TaskBody t={t} people={people} today={today} menu={menu} />
      </div>
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            ref={menuRef}
            role="menu"
            aria-label="Move to"
            initial={{ opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="absolute right-2 top-11 z-30 min-w-[190px] origin-top-right rounded-[14px] bg-card p-1.5 shadow-[var(--fy-pop)]"
          >
            <p className="px-2.5 pb-1 pt-2 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">Move to</p>
            {STATUSES.map((s, i) => {
              const here = s.id === t.status;
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  role="menuitem"
                  aria-disabled={here}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.25 }}
                  onClick={() => {
                    if (here) return;
                    onMove(s.id);
                    onMenu(false);
                  }}
                  onKeyDown={(e: ReactKeyboardEvent<HTMLButtonElement>) => {
                    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                    e.preventDefault();
                    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? [])];
                    const at = items.indexOf(e.currentTarget);
                    items[(at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-left text-sm outline-none ${here ? "cursor-default text-[var(--fy-faint)]" : "hover:bg-[var(--fy-soft)] focus-visible:bg-[var(--fy-soft)]"}`}
                >
                  <span className="h-2.5 w-2.5 flex-none rounded-full" style={{ background: s.dot }} />
                  {s.label}
                  {here ? <span className="ml-auto text-xs">Current</span> : null}
                </motion.button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

interface DragState {
  id: string;
  pointerId: number;
  sx: number;
  sy: number;
  offX: number;
  offY: number;
  w: number;
  active: boolean;
  from: Status;
  key: string;
}

export function TasksView({
  q,
  tasks,
  setTasks,
  people,
  meId,
  today,
  fresh,
  onDialog,
  onToast,
}: {
  q: string;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  people: Person[];
  meId: string;
  today: Date;
  fresh: Set<string>;
  onDialog: (k: DialogKind) => void;
  onToast: (m: string) => void;
}) {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [menu, setMenu] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; w: number; dropping: boolean } | null>(null);
  const [over, setOver] = useState<Status | null>(null);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const gx = useMotionValue(0);
  const gy = useMotionValue(0);

  const matches = (t: Task) => {
    if (filter === "mine" && !t.who.includes(meId)) return false;
    if (filter === "high" && t.pri !== "high") return false;
    if (filter === "week" && (t.status === "done" || t.due === null || t.due < 0 || t.due > 7)) return false;
    if (q) {
      const hay = `${t.title} ${t.tag} ${t.who.map((id) => people.find((p) => p.id === id)?.name ?? "").join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  };
  const shown = tasks.filter(matches);

  const finish = (id: string, from: Status) => {
    const t = tasksRef.current.find((x) => x.id === id);
    if (!t) return;
    const to = t.status;
    setTasks((ts) =>
      ts.map((x) => {
        if (x.id !== id) return x;
        if (to === "done" && from !== "done") return { ...x, prog: 1 };
        if (to !== "done" && from === "done") return { ...x, prog: 0.8 };
        if (to === "todo" && x.prog === 0) return x;
        if (to !== "todo" && x.prog === 0) return { ...x, prog: 0.15 };
        return x;
      }),
    );
    if (to !== from) {
      const label = STATUSES.find((s) => s.id === to)?.label ?? to;
      setLive(`Moved ${t.title} to ${label}`);
      if (to === "done") {
        setCelebrate(id);
        onToast(`“${t.title}” is done`);
        window.setTimeout(() => setCelebrate((c) => (c === id ? null : c)), 900);
      }
    }
  };

  const moveByMenu = (id: string, s: Status) => {
    const t = tasksRef.current.find((x) => x.id === id);
    if (!t) return;
    const from = t.status;
    setTasks((ts) => moveTask(ts, id, s, null));
    tasksRef.current = moveTask(tasksRef.current, id, s, null);
    finish(id, from);
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      const wrap = wrapRef.current;
      if (!d || !wrap || e.pointerId !== d.pointerId) return;
      if (!d.active) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
        d.active = true;
        setMenu(null);
        setDrag({ id: d.id, w: d.w, dropping: false });
      }
      const wr = wrap.getBoundingClientRect();
      gx.set(e.clientX - wr.left - d.offX);
      gy.set(e.clientY - wr.top - d.offY);
      const under = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const col = under?.closest<HTMLElement>("[data-fy-col]");
      if (!col) {
        setOver(null);
        return;
      }
      const status = col.dataset.fyCol as Status;
      setOver(status);
      let before: string | null = null;
      for (const c of col.querySelectorAll<HTMLElement>("[data-fy-task]")) {
        if (c.dataset.fyTask === d.id) continue;
        const r = c.getBoundingClientRect();
        if (e.clientY < r.top + r.height / 2) {
          before = c.dataset.fyTask ?? null;
          break;
        }
      }
      const key = `${status}|${before ?? ""}`;
      if (key !== d.key) {
        d.key = key;
        setTasks((ts) => moveTask(ts, d.id, status, before));
      }
    };
    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      dragRef.current = null;
      if (!d.active) return;
      setOver(null);
      const wrap = wrapRef.current;
      const ph = wrap?.querySelector<HTMLElement>(`[data-fy-task="${d.id}"]`);
      const done = () => {
        setDrag(null);
        finish(d.id, d.from);
      };
      if (!wrap || !ph || reduce || e.type === "pointercancel") {
        done();
        return;
      }
      setDrag((s) => (s ? { ...s, dropping: true } : s));
      const wr = wrap.getBoundingClientRect();
      const r = ph.getBoundingClientRect();
      Promise.all([animate(gx, r.left - wr.left, { duration: 0.35, ease: E_OUT }), animate(gy, r.top - wr.top, { duration: 0.35, ease: E_OUT })]).then(done);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    // finish reads refs; the listeners only need to be bound once per view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gx, gy, reduce, setTasks]);

  const startDrag = (e: ReactPointerEvent<HTMLElement>, t: Task) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button,[role=menu]")) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const r = e.currentTarget.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    gx.set(r.left - wr.left);
    gy.set(r.top - wr.top);
    dragRef.current = {
      id: t.id,
      pointerId: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      offX: e.clientX - r.left,
      offY: e.clientY - r.top,
      w: r.width,
      active: false,
      from: t.status,
      key: "",
    };
  };

  const ghost = drag ? tasks.find((t) => t.id === drag.id) : undefined;

  return (
    <>
      <ViewHead title="Tasks" sub="Drag a card to another stage, or use its menu to move it." id="fy-h-tasks">
        <Magnetic className="fy-primary" onClick={() => onDialog("task")}>
          <Plus className="h-5 w-5" />
          New Task
        </Magnetic>
      </ViewHead>
      <motion.div variants={fileV} className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <Seg<TaskFilter>
          id="fy-filter"
          label="Filter tasks"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "all", label: "All" },
            { id: "mine", label: "My tasks" },
            { id: "high", label: "High priority" },
            { id: "week", label: "Due this week" },
          ]}
        />
        <p className="px-1 text-sm text-muted-foreground">
          <b className="font-semibold text-foreground">{shown.length}</b> {shown.length === 1 ? "task" : "tasks"} shown
        </p>
      </motion.div>
      <div ref={wrapRef} className="relative">
        <motion.div layoutScroll className="fy-kanban fy-scroll">
          {STATUSES.map((s) => {
            const list = shown.filter((t) => t.status === s.id);
            const isOver = over === s.id;
            return (
              <motion.section
                key={s.id}
                variants={cardV}
                data-fy-col={s.id}
                aria-label={`${s.label}, ${list.length} tasks`}
                className={`flex min-h-[420px] min-w-0 flex-col rounded-[20px] p-3.5 transition-[background-color,box-shadow] duration-200 ${
                  isOver ? "bg-[var(--fy-soft)] shadow-[inset_0_0_0_2px_var(--fy-400)]" : "bg-[color-mix(in_srgb,var(--card)_55%,transparent)] shadow-[inset_0_0_0_1px_var(--border)]"
                }`}
              >
                <div className="flex items-center gap-2.5 px-1 pb-3 pt-1">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.dot }} />
                  <h2 className="text-[15px] font-semibold">{s.label}</h2>
                  <span className="ml-auto min-w-7 rounded-full bg-card px-2 py-0.5 text-center text-[12.5px] font-semibold shadow-[inset_0_0_0_1px_var(--border)]">{list.length}</span>
                </div>
                <div className="grid min-h-[60px] min-w-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-3">
                  {list.map((t) => (
                    <TaskCard
                      key={t.id}
                      t={t}
                      people={people}
                      today={today}
                      placeholder={drag?.id === t.id}
                      fresh={fresh.has(t.id)}
                      celebrate={celebrate === t.id}
                      menuOpen={menu === t.id}
                      onMenu={(o) => setMenu(o ? t.id : null)}
                      onMove={(st) => moveByMenu(t.id, st)}
                      onPointerDown={(e) => startDrag(e, t)}
                    />
                  ))}
                  {list.length === 0 ? <p className="rounded-[14px] px-2.5 py-5 text-center text-[13px] text-[var(--fy-faint)] shadow-[inset_0_0_0_1.5px_var(--border)]">{q ? "No matches here" : "Drop a card here"}</p> : null}
                </div>
              </motion.section>
            );
          })}
        </motion.div>
        {drag && ghost ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-40 cursor-grabbing rounded-2xl bg-card px-3.5 pb-3 pt-3.5 shadow-[0_24px_50px_-16px_rgb(19_26_21/0.4)]"
            style={{ x: gx, y: gy, width: drag.w }}
            initial={{ scale: 1 }}
            animate={{ scale: drag.dropping ? 1 : 1.03 }}
            transition={{ duration: 0.25, ease: E_OUT }}
          >
            <TaskBody t={ghost} people={people} today={today} menu={<span className="ml-auto h-[30px] w-[30px]" />} />
          </motion.div>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </>
  );
}

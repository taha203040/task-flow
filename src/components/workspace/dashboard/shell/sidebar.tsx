import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { ChevronLeft, Ellipsis, Flag, X } from "lucide-react";
import type { View } from "../fy-types";
import { E_INOUT, E_OUT, NAV, NAV_GROUPS } from "../fy-utils";
import { Logo } from "../fy-ui";

export function Sidebar({ view, onGo, workspaceName, openCount, unreadCount, sprintPct, backLabel, onBack }: { view: View; onGo: (v: View) => void; workspaceName: string; openCount: number; unreadCount: number; sprintPct: number; backLabel?: string; onBack?: () => void }) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const refs = useRef<Partial<Record<View, HTMLButtonElement | null>>>({});
  const lastY = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = refs.current[view];
    const rail = scope.current;
    if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 40) / 2;
    if (lastY.current === null || reduce) {
      run(rail, { y, opacity: 1 }, { duration: 0 });
      if (lastY.current === null && !reduce) run(rail, { scaleY: [0, 1] }, { duration: 0.6, delay: 0.45, ease: E_OUT });
    } else {
      run(rail, { y }, { duration: 0.5, ease: E_INOUT });
    }
    lastY.current = y;
  }, [view, reduce, run, scope]);

  return (
    <motion.aside
      aria-label="Primary"
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: E_OUT }}
      className="fy-scroll hidden h-full w-[224px] flex-none flex-col overflow-y-auto overscroll-contain rounded-[26px] bg-muted pb-[18px] pt-[22px] lg:flex xl:w-[252px]"
    >
      <div className="flex items-center gap-3 px-[26px]">
        <Logo className="h-10 w-10 text-[var(--fy-mark)]" />
        <span className="truncate text-[22px] font-semibold tracking-[-0.03em]">{workspaceName}</span>
      </div>
      {/*{onBack ? (
        <button type="button" onClick={onBack} aria-label={backLabel || "Back"} title={backLabel || "Back"} className={`fy-focus mx-[18px] mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-card text-[14px] font-medium text-muted-foreground hover:text-foreground ${backLabel ? "px-3.5" : "w-10 justify-center"}`}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel || null}
        </button>
      ) : null}*/}
      <div className="relative mt-8">
        <span ref={scope} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[1] h-10 w-[5px] origin-center rounded-r-md bg-[var(--fy-700)] opacity-0" />
        {NAV_GROUPS.map((g, gi) => (
          <nav key={g.id} aria-labelledby={`fy-nav-${g.id}`} className={gi ? "mt-5" : ""}>
            <p id={`fy-nav-${g.id}`} className="px-7 pb-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fy-faint)]">
              {g.label}
            </p>
            <ul>
              {g.items.map((n) => {
                const on = n.id === view;
                const Icon = n.icon;
                return (
                  <li key={n.id}>
                    <button
                      ref={(el) => {
                        refs.current[n.id] = el;
                      }}
                      type="button"
                      aria-current={on ? "page" : undefined}
                      onClick={() => onGo(n.id)}
                      className={`fy-focus-in relative flex w-full items-center gap-3.5 px-7 py-2.5 text-left text-base transition-colors duration-200 ${on ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      <Icon className={`h-[22px] w-[22px] flex-none transition-colors ${on ? "text-[var(--fy-mark)]" : ""}`} strokeWidth={1.7} />
                      {n.label}
                      {n.id === "tasks" || (n.id === "inbox" && unreadCount > 0) ? (
                        <motion.span key={n.id === "tasks" ? openCount : unreadCount} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0, duration: 0.45 }} className="ml-auto rounded-md bg-[var(--fy-950)] px-[7px] py-0.5 text-[10.5px] font-semibold text-[#f0f7f2]">
                          {n.id === "tasks" ? openCount : unreadCount > 9 ? "+9" : unreadCount}
                        </motion.span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>
      {/*<div className="fy-swirl mx-[18px] mt-auto rounded-[20px] px-4 pb-4 pt-[18px]">
        <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-[#eef6f1] text-[#071a10]">
          <Flag className="h-[14px] w-[14px]" strokeWidth={2} />
        </span>
        <p className="mt-3 max-w-[9em] text-[19px] leading-[1.15] tracking-[-0.02em]">Sprint 14 wraps Friday</p>
        <p className="mt-1.5 text-xs text-[#b9d4c3]">
          {openCount} open tasks · {sprintPct}% shipped
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[rgb(238_246_241/0.18)]">
          <motion.div className="h-full origin-left rounded-full bg-[#eef6f1]" initial={{ scaleX: 0 }} animate={{ scaleX: sprintPct / 100 }} transition={{ duration: 1, ease: E_OUT, delay: 0.6 }} />
        </div>
        <button type="button" onClick={() => onGo("tasks")} className="mt-5 block w-full rounded-full bg-[var(--fy-800)] p-2.5 text-center text-[13.5px] font-semibold text-inherit transition-colors hover:bg-[var(--fy-700)] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_#eef6f1]">
          Open board
        </button>
      </div>*/}
    </motion.aside>
  );
}

const PHONE_IDS: View[] = ["dashboard", "tasks", "calendar"];
const PHONE_MAIN = NAV.filter((n) => PHONE_IDS.includes(n.id));
const PHONE_MORE = NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((n) => !PHONE_IDS.includes(n.id)) })).filter((g) => g.items.length > 0);

export function TabBar({ view, onGo, openCount, unreadCount }: { view: View; onGo: (v: View) => void; openCount: number; unreadCount: number }) {
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const sheetId = useId();
  const moreOn = !PHONE_IDS.includes(view);
  const moreLabel = NAV.find((n) => n.id === view)?.label;

  useEffect(() => {
    if (!open) return;
    sheetRef.current?.querySelector<HTMLElement>("[data-sheet-item]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        moreRef.current?.focus();
      }
      if (e.key === "Tab" && sheetRef.current) {
        const els = [...sheetRef.current.querySelectorAll<HTMLElement>("button")];
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const wide = () => {
      if (mq.matches) setOpen(false);
    };
    document.addEventListener("keydown", key);
    mq.addEventListener("change", wide);
    return () => {
      document.removeEventListener("keydown", key);
      mq.removeEventListener("change", wide);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    moreRef.current?.focus();
  };

  const cell = (on: boolean) =>
    `fy-focus-in relative flex h-14 w-full flex-col items-center justify-center gap-1 rounded-full text-[11.5px] font-semibold leading-none transition-colors sm:text-[12.5px] ${on ? "text-[#f2f8f4]" : "text-muted-foreground hover:text-foreground"}`;
  const pill = <motion.span layoutId="fy-tab-pill" className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} />;

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {open ? (
          <motion.button
            key="scrim"
            type="button"
            tabIndex={-1}
            aria-label="Close more pages"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[39] cursor-default bg-[rgb(13_24_17/0.32)] backdrop-blur-[2px]"
          />
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="sheet"
            ref={sheetRef}
            id={sheetId}
            role="dialog"
            aria-modal="true"
            aria-label="More pages"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="fixed inset-x-4 bottom-[calc(92px+env(safe-area-inset-bottom))] z-[41] mx-auto max-w-[360px] origin-bottom-right rounded-[22px] bg-card p-2.5 shadow-[var(--fy-pop)]"
          >
            <div className="flex items-center justify-between px-2.5 pb-1 pt-1">
              <p className="text-[15px] font-semibold">More</p>
              <button type="button" onClick={close} aria-label="Close" className="fy-focus grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>
            {PHONE_MORE.map((g) => (
              <nav key={g.id} aria-labelledby={`fy-more-${g.id}`} className="mt-1">
                <p id={`fy-more-${g.id}`} className="px-3 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--fy-faint)]">
                  {g.label}
                </p>
                <ul className="grid gap-0.5">
                  {g.items.map((n) => {
                    const on = n.id === view;
                    const Icon = n.icon;
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          data-sheet-item
                          aria-current={on ? "page" : undefined}
                          onClick={() => {
                            onGo(n.id);
                            close();
                          }}
                          className={`fy-focus-in flex h-12 w-full items-center gap-3 rounded-[14px] px-3 text-left text-[15px] transition-colors ${on ? "bg-[var(--fy-soft)] font-semibold text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                        >
                          <Icon className={`h-5 w-5 flex-none ${on ? "text-[var(--fy-mark)]" : ""}`} strokeWidth={1.8} />
                          {n.label}
                          {n.id === "inbox" && unreadCount > 0 ? (
                            <span className="ml-auto rounded-md bg-[var(--fy-950)] px-[7px] py-0.5 text-[10.5px] font-semibold text-[#f0f7f2]">
                              {unreadCount > 9 ? "+9" : unreadCount}
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <nav aria-label="Primary" className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
        <ul className="grid w-full max-w-[360px] grid-cols-4 gap-1 rounded-full bg-card p-1.5 shadow-[0_0_0_1px_var(--border),0_18px_40px_-14px_rgb(19_26_21/0.35)]">
          {PHONE_MAIN.map((n) => {
            const on = n.id === view;
            const Icon = n.icon;
            return (
              <li key={n.id}>
                <button type="button" aria-current={on ? "page" : undefined} onClick={() => onGo(n.id)} className={cell(on)}>
                  {on ? pill : null}
                  <span className="relative">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                    {n.id === "tasks" ? (
                      <span className="absolute -right-3.5 -top-1.5 rounded-md bg-[var(--fy-950)] px-1 text-[9.5px] leading-[14px] text-[#f0f7f2] shadow-[0_0_0_2px_var(--card)]">{openCount}</span>
                    ) : null}
                  </span>
                  <span className="relative">{n.label}</span>
                </button>
              </li>
            );
          })}
          <li>
            <button
              ref={moreRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={open ? sheetId : undefined}
              onClick={() => setOpen((o) => !o)}
              className={cell(moreOn)}
            >
              {moreOn ? pill : null}
              {unreadCount > 0 ? (
                <span aria-hidden="true" className="absolute right-3 top-1.5 grid min-h-[16px] min-w-[16px] place-items-center rounded-full bg-[var(--fy-rose)] px-1 text-[9px] font-semibold leading-none text-[var(--fy-100)] shadow-[0_0_0_2px_var(--card)]">
                  {unreadCount > 9 ? "+9" : unreadCount}
                </span>
              ) : null}
              <Ellipsis className="relative h-5 w-5" strokeWidth={1.8} />
              <span className="relative">More</span>
              {moreOn && moreLabel ? <span className="sr-only">, showing {moreLabel}</span> : null}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

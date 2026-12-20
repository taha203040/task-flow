import { useEffect, useRef, useState, type RefObject } from "react";
import { motion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import type { InvitationInput, Notice, Person } from "../fy-types";
import { E_OUT } from "../fy-utils";
import { Avatar } from "../fy-ui";

export function Tray({
  notes,
  people,
  invitations,
  onInvitationRespond,
  onRead,
  onOpen,
  onClose,
  onViewAll,
  bellRef,
}: {
  notes: Notice[];
  people: Person[];
  invitations: InvitationInput[];
  onInvitationRespond: (id: string, decision: "accept" | "decline") => void | Promise<void>;
  onRead: () => void;
  onOpen: (n: Notice) => void;
  onClose: () => void;
  onViewAll?: () => void;
  bellRef: RefObject<HTMLButtonElement | null>;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pending, setPending] = useState<{ id: string; decision: "accept" | "decline" } | null>(null);
  const unreadCount = notes.filter((n) => n.unread).length;
  const respond = (id: string, decision: "accept" | "decline") => {
    if (pending) return;
    setPending({ id, decision });
    void Promise.resolve(onInvitationRespond(id, decision))
      .catch(() => {})
      .finally(() => setPending(null));
  };
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node) && !bellRef.current?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        bellRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [onClose, bellRef]);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label="Notifications"
      initial={{ opacity: 0, scale: 0.92, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.15 } }}
      transition={{ type: "spring", bounce: 0, duration: 0.45 }}
      className="fixed inset-x-3 top-[76px] z-50 origin-top-right rounded-[20px] bg-card p-4 shadow-[var(--fy-pop)] sm:absolute sm:inset-x-auto sm:right-[-8px] sm:top-[calc(100%+12px)] sm:w-[360px]"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <p className="font-semibold">Notifications{unreadCount > 0 ? ` · ${unreadCount} new` : ""}</p>
        <button type="button" onClick={onRead} disabled={unreadCount === 0} className="fy-focus rounded-md text-[13.5px] font-semibold text-[var(--fy-text)] hover:underline hover:underline-offset-[3px] disabled:cursor-default disabled:opacity-40 disabled:no-underline">
          Mark all read
        </button>
      </div>
      {invitations.length ? (
        <div className="mb-3 grid gap-2">
          <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">Team invitations</p>
          {invitations.map((inv) => {
            const busy = pending?.id === inv.id ? pending.decision : null;
            return (
              <div key={inv.id} className="rounded-[14px] bg-muted p-3">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{inv.teamName}</span>
                  <span className="flex-none rounded-full bg-[var(--fy-soft)] px-2 py-[2px] text-[11px] font-semibold text-[var(--fy-text)]">{inv.role}</span>
                </div>
                {inv.invitedBy ? <p className="mt-0.5 text-[12px] text-[var(--fy-faint)]">Invited by {inv.invitedBy}</p> : null}
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => respond(inv.id, "accept")}
                    disabled={pending !== null}
                    className="fy-primary fy-focus inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold disabled:opacity-60"
                  >
                    {busy === "accept" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => respond(inv.id, "decline")}
                    disabled={pending !== null}
                    className="fy-ghost fy-focus inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold disabled:opacity-60"
                  >
                    {busy === "decline" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                    Decline
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
      <ul className="grid gap-1">
        {notes.map((n, i) => {
          const p = people.find((x) => x.id === n.who);
          return (
            <motion.li key={n.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + i * 0.04, duration: 0.3, ease: E_OUT }}>
              <button
                type="button"
                onClick={() => onOpen(n)}
                className={`fy-focus flex w-full items-start gap-3 rounded-[14px] p-2.5 text-left text-[13.5px] leading-[1.4] text-muted-foreground transition-colors hover:bg-muted ${n.unread ? "bg-[var(--fy-soft)]" : ""}`}
              >
                {p ? <Avatar name={p.name} tint={p.tint} size={36} /> : null}
                <span>
                  {n.text}
                  <span className="mt-0.5 block text-xs text-[var(--fy-faint)]">{n.ago}</span>
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>
      {notes.length === 0 ? <p className="px-2.5 py-4 text-[13.5px] text-[var(--fy-faint)]">You are all caught up.</p> : null}
      {onViewAll ? (
        <button type="button" onClick={onViewAll} className="fy-ghost fy-focus mt-2.5 h-11 w-full rounded-full text-[13.5px] font-semibold">
          View all notifications
        </button>
      ) : null}
    </motion.div>
  );
}

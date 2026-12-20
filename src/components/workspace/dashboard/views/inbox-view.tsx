import { useState } from "react";
import { motion } from "motion/react";
import { Bell, CheckCheck, Inbox, LoaderCircle, Mail, RefreshCw } from "lucide-react";
import type { InvitationInput, Notice } from "../fy-types";
import { E_OUT } from "../fy-utils";
import { Card, CardTitle, Magnetic, ViewHead } from "../fy-ui";

export function InboxView({
  q,
  notices,
  invitations,
  activityError,
  onReload,
  onMarkRead,
  onOpenNotice,
  onInvitationRespond,
}: {
  q: string;
  notices: Notice[];
  invitations: InvitationInput[];
  activityError: string;
  onReload: () => void;
  onMarkRead: () => void;
  onOpenNotice: (n: Notice) => void;
  onInvitationRespond: (id: string, decision: "accept" | "decline") => void | Promise<void>;
}) {
  const [pending, setPending] = useState<{ id: string; decision: "accept" | "decline" } | null>(null);
  const [confirmDecline, setConfirmDecline] = useState<string | null>(null);
  const [handled, setHandled] = useState<Set<string>>(() => new Set());
  const unread = notices.filter((n) => n.unread);
  const shown = notices.filter((n) => !q || `${n.text} ${n.projectName ?? ""}`.toLowerCase().includes(q));
  const visibleInvites = invitations.filter((i) => !handled.has(i.id));
  const respond = (id: string, decision: "accept" | "decline") => {
    if (pending) return;
    setPending({ id, decision });
    setConfirmDecline(null);
    setHandled((h) => new Set(h).add(id));
    void Promise.resolve(onInvitationRespond(id, decision))
      .catch(() => {
        setHandled((h) => {
          const next = new Set(h);
          next.delete(id);
          return next;
        });
      })
      .finally(() => setPending(null));
  };
  return (
    <>
      <ViewHead title="Inbox" sub="Your activity updates and team invitations." id="fy-h-inbox">
        <Magnetic className="fy-ghost" onClick={onReload}>
          <RefreshCw className="h-5 w-5" />
          Refresh
        </Magnetic>
        {unread.length ? (
          <Magnetic className="fy-primary" onClick={onMarkRead}>
            <CheckCheck className="h-5 w-5" />
            Mark all read
          </Magnetic>
        ) : null}
      </ViewHead>
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <Card label="Notifications" className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Notifications</CardTitle>
            {unread.length ? (
              <span className="rounded-full bg-[var(--fy-rose-bg)] px-2.5 py-[3px] text-[11.5px] font-semibold text-[var(--fy-rose)]">{unread.length} new</span>
            ) : null}
          </div>
          {activityError ? (
            <div role="alert" className="mt-4 grid place-items-center gap-3 rounded-[16px] bg-muted px-4 py-10 text-center">
              <p className="text-[14px] text-muted-foreground">{activityError}</p>
              <Magnetic className="fy-primary" onClick={onReload}>
                <RefreshCw className="h-5 w-5" />
                Try again
              </Magnetic>
            </div>
          ) : shown.length === 0 ? (
            <div className="mt-4 grid place-items-center gap-2 rounded-[16px] bg-muted px-4 py-12 text-center">
              <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                <Bell className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <p className="text-[15px] font-semibold">{q ? "No notifications match your search" : "Your activity feed is clear"}</p>
              <p className="max-w-xs text-[13px] text-[var(--fy-faint)]">{q ? "Try another search." : "New updates and task assignments will appear here."}</p>
            </div>
          ) : (
            <ul className="mt-4 grid gap-2">
              {shown.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + i * 0.03, duration: 0.3, ease: E_OUT }}>
                  <button
                    type="button"
                    onClick={() => onOpenNotice(n)}
                    className={`fy-focus flex w-full items-start gap-3 rounded-[14px] p-3 text-left transition-colors hover:bg-muted ${n.unread ? "bg-[var(--fy-soft)]" : ""}`}
                  >
                    <span aria-hidden="true" className={`mt-1.5 h-2 w-2 flex-none rounded-full ${n.unread ? "bg-[var(--fy-rose)]" : "bg-[var(--border)]"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-medium leading-[1.4] text-foreground">{n.text}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--fy-faint)]">
                        {n.projectName ? <span className="rounded-full bg-[var(--fy-soft)] px-2 py-[2px] text-[11px] font-semibold text-[var(--fy-text)]">{n.projectName}</span> : null}
                        <time dateTime={n.date ?? undefined}>{n.date ? new Date(n.date).toLocaleString() : n.ago}</time>
                        {n.unread ? <span className="font-semibold text-[var(--fy-text)]">Unread</span> : null}
                      </span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
          )}
        </Card>
        <Card label="Team invitations" className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Team invitations</CardTitle>
            {visibleInvites.length ? (
              <span className="rounded-full bg-[var(--fy-amber-bg)] px-2.5 py-[3px] text-[11.5px] font-semibold text-[var(--fy-amber)]">{visibleInvites.length} pending</span>
            ) : null}
          </div>
          {visibleInvites.length ? (
            <ul className="mt-4 grid gap-3">
              {visibleInvites.map((inv) => {
                const busy = pending?.id === inv.id ? pending.decision : null;
                return (
                  <li key={inv.id} className="rounded-[16px] bg-muted p-3">
                    <div className="flex items-center gap-3">
                      <span aria-hidden="true" className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[var(--fy-soft)]">
                        <Mail className="h-4 w-4 text-[var(--fy-text)]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-semibold">{inv.teamName}</span>
                        <span className="block truncate text-[12px] text-[var(--fy-faint)]">{inv.invitedBy ? `Invited by ${inv.invitedBy}` : inv.email ? `Sent to ${inv.email}` : ""}</span>
                      </span>
                      <span className="flex-none rounded-full bg-[var(--fy-soft)] px-2.5 py-[3px] text-[11px] font-semibold text-[var(--fy-text)]">{inv.role}</span>
                    </div>
                    {confirmDecline === inv.id ? (
                      <div className="mt-3 rounded-[12px] bg-[var(--fy-rose-bg)] p-2.5">
                        <p className="text-[12.5px] font-medium leading-[1.4] text-[var(--fy-rose)]">Decline invitation to {inv.teamName}? You can be invited again later.</p>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            onClick={() => respond(inv.id, "decline")}
                            disabled={pending !== null}
                            className="fy-primary fy-focus inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold disabled:opacity-60"
                          >
                            {busy === "decline" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                            Confirm decline
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDecline(null)}
                            disabled={pending !== null}
                            className="fy-ghost fy-focus h-10 flex-1 rounded-full text-[13px] font-semibold disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => respond(inv.id, "accept")}
                          disabled={pending !== null}
                          className="fy-primary fy-focus inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-[13.5px] font-semibold disabled:opacity-60"
                        >
                          {busy === "accept" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                          Accept invitation
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDecline(inv.id)}
                          disabled={pending !== null}
                          className="fy-ghost fy-focus h-11 flex-1 rounded-full text-[13.5px] font-semibold disabled:opacity-60"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-4 grid place-items-center gap-2 rounded-[16px] bg-muted px-4 py-10 text-center">
              <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                <Inbox className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <p className="text-[13.5px] text-[var(--fy-faint)]">No pending team invitations.</p>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

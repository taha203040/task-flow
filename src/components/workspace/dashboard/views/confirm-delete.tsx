import { useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";

/** Destructive action with an inline two-step confirm, styled with the dashboard tokens. */
export function ConfirmDelete({ label, question, hint, busy, onConfirm }: { label: string; question: string; hint?: string; busy: boolean; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        disabled={busy}
        className="fy-focus inline-flex h-12 items-center justify-center gap-2 rounded-full bg-card px-5 text-[15px] font-medium text-[var(--fy-rose)] shadow-[inset_0_0_0_1.5px_var(--fy-rose)] transition-colors hover:bg-[var(--fy-rose-bg)] disabled:opacity-50"
      >
        <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
        {label}
      </button>
    );
  }
  return (
    <span role="alertdialog" aria-label={question} className="flex flex-wrap items-center justify-center gap-2 rounded-[24px] bg-[var(--fy-rose-bg)] p-1.5 pl-4">
      <span className="text-[13.5px] font-semibold text-[var(--fy-rose)]">
        {question}
        {hint ? <span className="block text-[12px] font-medium opacity-80">{hint}</span> : null}
      </span>
      <button
        type="button"
        autoFocus
        disabled={busy}
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
        className="fy-focus inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--fy-rose)] px-4 text-[13px] font-semibold text-[var(--fy-100)] disabled:opacity-50"
      >
        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        Delete
      </button>
      <button type="button" disabled={busy} onClick={() => setAsking(false)} className="fy-focus h-10 rounded-full bg-card px-4 text-[13px] font-semibold text-[var(--fy-text)] disabled:opacity-50">
        Cancel
      </button>
    </span>
  );
}

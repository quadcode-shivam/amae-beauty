"use client";
import { useActionState, startTransition, useSyncExternalStore } from "react";
import type { FormState } from "@/app/admin/actions";

const subscribe = () => () => {};

/** Form wired to a server action, with pending state and result message. */
export function ActionForm({ action, submit, children, className }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string; children: React.ReactNode; className?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  // stays disabled until React is running, so nothing submits as a plain page load
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    // onSubmit keeps what was typed when the server rejects it
    <form method="post" className={className} onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => run(data)); }}>
      {children}
      <div className="col-span-full flex flex-wrap items-center gap-3">
        <button className="btn" disabled={pending || !ready}>{pending ? "Saving…" : submit}</button>
        {state.error && <p role="alert" className="text-sm text-crimson">{state.error}</p>}
        {state.ok && <p role="status" className="text-sm text-green-800">{state.ok}</p>}
      </div>
    </form>
  );
}

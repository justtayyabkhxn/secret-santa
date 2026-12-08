"use client";

import { useActionState, startTransition, type ReactNode } from "react";
import { joinGroup } from "@/app/actions";
import { ErrorNote, IconCheck, Ticket } from "@/app/ui";

export function JoinForm({ code, head }: { code: string; head: ReactNode }) {
  const [state, action, pending] = useActionState(joinGroup.bind(null, code), null);

  if (state?.joined) {
    return (
      <Ticket>
        {head}
        <div className="flex items-start gap-3">
          <IconCheck className="mt-1 size-7 shrink-0 text-teal" />
          <div>
            <p className="font-display text-3xl leading-none font-black text-ink uppercase">You’re in, {state.joined}!</p>
            <p className="mt-2 text-ink/70">Come back to this page when the organizer starts the draw to pick your name.</p>
          </div>
        </div>
      </Ticket>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <Ticket
        stub={
          <>
            {state?.error && <ErrorNote>{state.error}</ErrorNote>}
            <button className="btn" disabled={pending}>{pending ? "Submitting…" : "Submit your request"}</button>
          </>
        }
      >
        {head}
        <div className="space-y-4">
          <div>
            <label className="field-label" htmlFor="name">Your name</label>
            <input id="name" name="name" required maxLength={40} className="field" placeholder="Priya Sharma" autoComplete="name" />
          </div>
          <div>
            <label className="field-label" htmlFor="wish">What would you like?</label>
            <textarea id="wish" name="wish" required rows={3} maxLength={300} className="field" placeholder="Filter coffee, a good thriller, desk plants…" />
            <p className="mt-1.5 text-sm text-ink/60">Only the person who picks your name gets to see this.</p>
          </div>
        </div>
      </Ticket>
    </form>
  );
}

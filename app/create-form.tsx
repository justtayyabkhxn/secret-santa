"use client";

import { useActionState, startTransition } from "react";
import { createGroup } from "./actions";
import { ErrorNote, Ticket } from "./ui";

export function CreateForm() {
  const [error, action, pending] = useActionState(createGroup, null);

  return (
    <form
      // Manual submit so React doesn't wipe the fields when there's an error.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <Ticket
        stub={
          <>
            {error && <ErrorNote>{error}</ErrorNote>}
            <button className="btn" disabled={pending}>{pending ? "Creating…" : "Create party"}</button>
          </>
        }
      >
        <h1 className="mb-4 border-b-2 border-dashed border-ink/15 pb-3 font-display text-[2.1rem] leading-none font-black text-ink uppercase">New party</h1>
        <div className="space-y-4">
          <div>
            <label className="field-label" htmlFor="name">Party name</label>
            <input id="name" name="name" required maxLength={80} className="field" placeholder="Team Phoenix Christmas" />
          </div>
          <div>
            <label className="field-label" htmlFor="revealAt">Requests sealed until</label>
            <input id="revealAt" name="revealAt" type="datetime-local" required defaultValue="2027-01-01T23:30" className="field px-2" />
            <p className="mt-1.5 text-sm text-ink/60">India time. Until then only the person who picks a name sees that request; you see them all after this.</p>
          </div>
        </div>
      </Ticket>
    </form>
  );
}

"use client";

import { useActionState, startTransition } from "react";
import { login } from "@/app/actions";
import { ErrorNote, Ticket } from "@/app/ui";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);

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
            {error && <ErrorNote>{error}</ErrorNote>}
            <button className="btn" disabled={pending}>{pending ? "Checking…" : "Log in"}</button>
          </>
        }
      >
        <h1 className="mb-4 border-b-2 border-dashed border-ink/15 pb-3 font-display text-[2.1rem] leading-none font-black text-ink uppercase">Admin login</h1>
        <div className="space-y-4">
          <div>
            <label className="field-label" htmlFor="user">Username</label>
            <input id="user" name="user" required autoComplete="username" autoCapitalize="none" className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="pass">Password</label>
            <input id="pass" name="pass" type="password" required autoComplete="current-password" className="field" />
          </div>
        </div>
      </Ticket>
    </form>
  );
}

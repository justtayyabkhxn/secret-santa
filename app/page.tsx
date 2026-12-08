import { groups } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { logout } from "./actions";
import { CreateForm } from "./create-form";
import { Masthead, SectionTitle, Ticket, serial } from "./ui";

export default async function Home() {
  const admin = await isAdmin();
  // Public list: names and counts only. Requests and admin keys never go to the public.
  const all = await (await groups())
    .find({}, { projection: { name: 1, joinCode: 1, drawn: 1, participants: { name: 1 }, ...(admin && { adminToken: 1 }) } })
    .sort({ _id: -1 })
    .toArray();

  return (
    <>
      <Masthead sub={admin ? undefined : "Pick your party, add your name and what you’d like."} />
      <div className="space-y-5">
        <Ticket>
          <SectionTitle>Parties</SectionTitle>
          {all.length ? (
            <ol className="divide-y divide-dashed divide-ink/15">
              {all.map((g) => (
                <li key={g.joinCode} className="flex min-h-14 items-center gap-3 py-2">
                  <span className="w-12 font-display text-lg font-black text-serial">{serial(g.joinCode)}</span>
                  <a href={`/j/${g.joinCode}`} className="min-w-0 flex-1 hover:underline">
                    <span className="block truncate text-lg font-semibold text-ink">{g.name}</span>
                    <span className="text-sm text-ink/60">
                      {g.participants.length} joined · {g.drawn ? "Names drawn" : "Open to join"}
                    </span>
                  </a>
                  {admin && g.adminToken ? (
                    <a href={`/admin/${g.adminToken}`} className="btn-quiet">Manage</a>
                  ) : (
                    !g.drawn && <a href={`/j/${g.joinCode}`} className="rounded-md bg-marigold px-3 py-1.5 font-display text-lg font-black text-ink uppercase">Join</a>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="py-2 text-ink/60">No parties yet.</p>
          )}
        </Ticket>

        {admin && <CreateForm />}

        {admin && (
          <form action={logout} className="text-center">
            <button className="font-semibold text-white/80 underline underline-offset-4 hover:text-white">Log out</button>
          </form>
        )}
      </div>
    </>
  );
}

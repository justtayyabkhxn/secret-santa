import { notFound } from "next/navigation";
import { groups } from "@/lib/db";
import { Masthead, Register, SectionTitle, Ticket, TicketHead, serial } from "@/app/ui";
import { JoinForm } from "./join-form";
import { PickForm } from "./pick-form";

export default async function Party({ params }: PageProps<"/j/[code]">) {
  const { code } = await params;
  // Never load requests here; the only wish that leaves the server is the one returned by a successful pick.
  const g = await (await groups()).findOne(
    { joinCode: code },
    { projection: { name: 1, drawn: 1, "participants.name": 1, "participants.token": 1, picks: 1 } },
  );
  if (!g) notFound();

  const pickedTokens = new Set((g.picks ?? []).map((p) => p.token));
  // Open picking: anyone can choose any name that hasn't picked yet.
  const pickable = g.participants
    .filter((p) => !pickedTokens.has(p.token))
    .map(({ token, name }) => ({ token, name }));
  const head = <TicketHead title={g.name} no={serial(code)} />;

  return (
    <>
      <Masthead sub={g.drawn ? "The draw is on. Pick your name to find out who you’re gifting." : "Add your name and what you’d like."} />
      <div className="space-y-5">
        {!g.drawn ? (
          <JoinForm code={code} head={head} />
        ) : (
          <PickForm code={code} party={g.name} head={head} people={pickable} />
        )}

        <Ticket>
          <SectionTitle count={g.participants.length}>Ticket holders</SectionTitle>
          <Register people={g.participants} aside={(token) => g.drawn && pickedTokens.has(token) && <span className="text-sm font-semibold text-teal">Picked</span>} />
        </Ticket>
      </div>
    </>
  );
}

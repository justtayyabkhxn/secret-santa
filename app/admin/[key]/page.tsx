import { notFound } from "next/navigation";
import { groups } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { drawNames, removePerson } from "@/app/actions";
import { ShareButton } from "@/app/share";
import { IconLock, IconX, Masthead, Register, SectionTitle, Ticket, TicketHead, fmtIST, serial } from "@/app/ui";

export default async function Admin({ params }: PageProps<"/admin/[key]">) {
  const { key: admin } = await params;
  await requireAdmin();
  const g = await (await groups()).findOne({ adminToken: admin });
  if (!g) notFound();
  const n = g.participants.length;
  // Checked on the server: before revealAt, wishes never leave the DB.
  const unlocked = Date.now() >= g.revealAt.getTime();

  return (
    <>
      <Masthead />
      <p className="-mt-2 mb-5 text-center"><a href="/" className="font-semibold text-white/80 underline underline-offset-4 hover:text-white">All parties</a></p>

      <div className="space-y-5">
        <Ticket
          stub={
            <>
              <ShareButton path={`/j/${g.joinCode}`} text={`You're in "${g.name}" at Aliya ki Party! Grab your ticket:`} />
              <p className="mt-2.5 text-center text-sm text-ink/60">Post it in the group chat. Everyone adds their name and what they’d like.</p>
            </>
          }
        >
          <TicketHead title={g.name} no={serial(g.joinCode)} />
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="field-label">Status</p>
              <p className="font-display text-2xl font-black text-ink uppercase">{g.drawn ? "Drawn" : "Open for tickets"}</p>
            </div>
            {g.drawn && <span className="stamp animate-stamp text-teal">Drawn</span>}
          </div>
        </Ticket>

        <Ticket
          stub={
            g.drawn ? (
              <p className="text-ink/70">
                “Pick a name” is live on the party page. {g.picks?.length ?? 0} of {n} have picked. One pick per device, and pairings stay secret, even from you.
              </p>
            ) : (
              <form action={drawNames.bind(null, admin)}>
                <button className="btn" disabled={n < 3}>{n < 3 ? `Need ${3 - n} more to draw` : `Start the draw · ${n} tickets`}</button>
                <p className="mt-2.5 text-center text-sm text-ink/60">Closes joining and turns on “Pick a name” for everyone. It can’t be undone.</p>
              </form>
            )
          }
        >
          <SectionTitle count={n}>Ticket holders</SectionTitle>
          <Register
            people={g.participants}
            aside={(token, name) =>
              !g.drawn && (
                <form action={removePerson.bind(null, admin, token)}>
                  <button aria-label={`Remove ${name}`} className="btn-quiet"><IconX className="size-4" /> Remove</button>
                </form>
              )
            }
          />
        </Ticket>

        <Ticket>
          <SectionTitle>Requests</SectionTitle>
          {unlocked ? (
            n ? (
              <ol className="divide-y divide-dashed divide-ink/15">
                {g.participants.map((p) => (
                  <li key={p.token} className="py-2.5">
                    <p className="flex items-baseline gap-3">
                      <span className="w-12 font-display text-lg font-black text-serial">{serial(p.token)}</span>
                      <span className="text-lg font-semibold text-ink">{p.name}</span>
                    </p>
                    <p className="pl-15 break-words whitespace-pre-wrap text-ink/80">{p.wishlist}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-ink/60">Nobody has joined yet.</p>
            )
          ) : (
            <div className="flex items-center gap-4 rounded-lg bg-ink px-4 py-4 text-white">
              <IconLock className="size-8 shrink-0 text-marigold" />
              <p>
                <span className="block font-display text-xl font-black tracking-wide uppercase">Sealed</span>
                <span className="text-white/80">Opens {fmtIST(g.revealAt)} IST</span>
              </p>
            </div>
          )}
        </Ticket>
      </div>
    </>
  );
}

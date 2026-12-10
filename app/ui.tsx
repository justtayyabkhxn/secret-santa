import type { ReactNode } from "react";

// Stable 4-digit ticket number from a random token.
export const serial = (token: string) => String(parseInt(token.replace(/-/g, "").slice(0, 6), 16) % 10000).padStart(4, "0");

export const fmtIST = (d: Date) =>
  d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** The printed masthead above every ticket. */
export function Masthead({ sub }: { sub?: string }) {
  return (
    <header className="mb-6 text-center">
      <p className="font-display text-[3.4rem] leading-[0.85] font-black tracking-tight text-white uppercase [text-shadow:0_3px_0_var(--color-night-deep)]">
        Aliya ki<br />Party
      </p>
      <div className="mx-auto mt-3 flex max-w-[16rem] items-center gap-2 text-[11px] font-bold tracking-[0.3em] text-marigold uppercase">
        <span className="h-px flex-1 bg-marigold/60" />Lucky draw<span className="h-px flex-1 bg-marigold/60" />
      </div>
      {sub && <p className="mx-auto mt-3 max-w-xs text-base text-white/90">{sub}</p>}
    </header>
  );
}

export function Ticket({ children, stub, className = "" }: { children: ReactNode; stub?: ReactNode; className?: string }) {
  return (
    <div className={`ticket animate-print ${className}`}>
      <div className="ticket-body">{children}</div>
      {stub && <div className="ticket-stub">{stub}</div>}
    </div>
  );
}

/** Ticket head: title on the left, red serial on the right. */
export function TicketHead({ title, no, children }: { title: ReactNode; no?: string; children?: ReactNode }) {
  return (
    <div className="mb-4 border-b-2 border-dashed border-ink/15 pb-4">
      <div className="flex items-start justify-between gap-3">
        <h1 className="font-display text-[2.1rem] leading-[0.95] font-black text-balance text-ink uppercase">{title}</h1>
        {no && (
          <p className="shrink-0 text-right font-display leading-none text-serial">
            <span className="block text-[10px] font-bold tracking-[0.2em]">NO.</span>
            <span className="text-3xl font-black">{no}</span>
          </p>
        )}
      </div>
      {children}
    </div>
  );
}


/** The ticket register: who's holding a ticket. Names only, never wishes. */
export function Register({ people, aside }: { people: { token: string; name: string }[]; aside?: (token: string, name: string) => ReactNode }) {
  if (!people.length) return <p className="py-3 text-ink/60">No tickets issued yet.</p>;
  return (
    <ol className="divide-y divide-dashed divide-ink/15">
      {people.map((p) => (
        <li key={p.token} className="flex min-h-12 items-center gap-3 py-1.5">
          <span className="w-12 font-display text-lg font-black text-serial">{serial(p.token)}</span>
          <span className="flex-1 truncate text-lg font-semibold text-ink">{p.name}</span>
          {aside?.(p.token, p.name)}
        </li>
      ))}
    </ol>
  );
}

export function SectionTitle({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <h2 className="mb-2 flex items-baseline justify-between font-display text-2xl font-black text-ink uppercase">
      {children}
      {count !== undefined && <span className="text-base font-bold text-ink/50">{count} {count === 1 ? "ticket" : "tickets"}</span>}
    </h2>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p role="alert" className="mb-3 rounded-md bg-serial/10 px-3 py-2 font-semibold text-serial">{children}</p>;
}

/* Icons: one 2px stroke family. */
const I = ({ d, className = "size-5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden><path d={d} /></svg>
);
export const IconShare = (p: { className?: string }) => <I {...p} d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />;
export const IconLock = (p: { className?: string }) => <I {...p} d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />;
export const IconX = (p: { className?: string }) => <I {...p} d="M6 6l12 12M18 6 6 18" />;
export const IconCamera = (p: { className?: string }) => <I {...p} d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />;
export const IconCheck =(p: { className?: string }) => <I {...p} d="m5 12 5 5L20 7" />;

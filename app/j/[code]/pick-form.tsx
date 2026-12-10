"use client";

import { useActionState, useState, startTransition, type ReactNode } from "react";
import { pickName } from "@/app/actions";
import { Scratch } from "@/app/scratch";
import { ErrorNote, IconCamera, Ticket, serial } from "@/app/ui";

type Props = { code: string; party: string; head: ReactNode; pickedHere: boolean; people: { token: string; name: string }[] };

// Draws the revealed card onto a canvas and saves it as a PNG.
async function saveCard(party: string, no: string, name: string, wish: string) {
  await document.fonts.ready;
  const css = getComputedStyle(document.body);
  const display = css.getPropertyValue("--font-shoulders") || "sans-serif";
  const sans = css.getPropertyValue("--font-archivo") || "sans-serif";
  const W = 1080, pad = 80;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;

  const wrap = (text: string, font: string, max: number) => {
    ctx.font = font;
    const lines: string[] = [];
    for (const para of text.split("\n")) {
      let line = "";
      for (const word of para.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (line && ctx.measureText(next).width > max) { lines.push(line); line = word; } else line = next;
      }
      lines.push(line);
    }
    return lines;
  };
  const nameFont = `900 120px ${display}`, wishFont = `500 44px ${sans}`;
  const nameLines = wrap(name.toUpperCase(), nameFont, W - pad * 2);
  const wishLines = wrap(wish, wishFont, W - pad * 2);
  c.width = W;
  c.height = 420 + nameLines.length * 110 + wishLines.length * 60 + 160;

  ctx.fillStyle = "#1a1840"; // night
  ctx.fillRect(0, 0, W, c.height);
  ctx.fillStyle = "#fffdf7"; // stock
  ctx.beginPath();
  ctx.roundRect(40, 40, W - 80, c.height - 80, 32);
  ctx.fill();

  let y = 150;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#1b1446";
  ctx.font = `900 64px ${display}`;
  ctx.fillText(party.toUpperCase(), pad, y, W - pad * 2 - 140);
  ctx.fillStyle = "#d7202b";
  ctx.textAlign = "right";
  ctx.fillText(no, W - pad, y);
  ctx.textAlign = "left";

  y += 110;
  ctx.fillStyle = "#00857f";
  ctx.font = `700 30px ${sans}`;
  ctx.fillText("YOU’RE THE SECRET SANTA FOR", pad, y);
  y += 120;
  ctx.fillStyle = "#d7202b";
  ctx.font = nameFont;
  for (const l of nameLines) { ctx.fillText(l, pad, y); y += 110; }
  y += 30;
  ctx.fillStyle = "#00857f";
  ctx.font = `700 30px ${sans}`;
  ctx.fillText("THEY’D LIKE", pad, y);
  y += 64;
  ctx.fillStyle = "#1b1446";
  ctx.font = wishFont;
  for (const l of wishLines) { ctx.fillText(l, pad, y); y += 60; }

  const blob = await new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), "image/png"));
  const file = new File([blob], `aliya-ki-party-${no}.png`, { type: "image/png" });
  // Phones: the share sheet has "Save image" (goes to Photos on iOS). Elsewhere: plain download.
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function PickForm({ code, party, head, pickedHere, people }: Props) {
  const [state, action, pending] = useActionState(pickName.bind(null, code), null);
  const [revealed, setRevealed] = useState(false);

  if (state?.name) {
    return (
      <div className="space-y-4">
        {revealed && (
          <div role="alert" className="animate-print flex items-center gap-3 rounded-xl bg-marigold px-4 py-3 text-ink">
            <IconCamera className="size-8 shrink-0" />
            <p className="font-semibold">Save the card or take a screenshot now. This is shown only once and you can’t pick again.</p>
          </div>
        )}
        <Ticket>
          {head}
          <p className="field-label">{revealed ? "You’re the Secret Santa for" : "Scratch to see who you’re gifting"}</p>
          <Scratch onReveal={() => setRevealed(true)}>
            <div className="px-4 py-5">
              <p className="font-display text-5xl leading-none font-black break-words text-serial uppercase">{state.name}</p>
              <p className="mt-4 field-label">They’d like</p>
              <p className="text-xl font-medium break-words whitespace-pre-wrap text-ink">{state.wish}</p>
            </div>
          </Scratch>
          {revealed && (
            <button type="button" className="btn mt-4" onClick={() => saveCard(party, serial(code), state.name!, state.wish ?? "")}>
              Save card as image
            </button>
          )}
          <p className="mt-4 text-sm text-ink/60">Keep it secret. Gift on the day.</p>
        </Ticket>
      </div>
    );
  }

  if (pickedHere) {
    return (
      <Ticket>
        {head}
        <span className="stamp animate-stamp text-serial">Already picked</span>
        <p className="mt-4 text-ink/70">You’ve already picked a name on this device. Each device gets one pick, so check your screenshot.</p>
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
            <button className="btn" disabled={pending || !people.length}>{pending ? "Picking…" : "Pick a name"}</button>
            <p className="mt-2.5 text-center text-sm text-ink/60">One pick per person and per device. Have your screenshot ready.</p>
          </>
        }
      >
        {head}
        <label className="field-label" htmlFor="me">Who are you?</label>
        <select id="me" name="me" required defaultValue="" className="field appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%231b1446%22%20stroke-width=%222%22%3E%3Cpath%20d=%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat pr-10">
          <option value="" disabled>Choose your name</option>
          {people.map((p) => <option key={p.token} value={p.token}>{p.name}</option>)}
        </select>
        {!people.length && <p className="mt-2 text-ink/60">Nothing to pick on this device. Open this link on the phone you joined with.</p>}
      </Ticket>
    </form>
  );
}

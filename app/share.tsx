"use client";

import { useState } from "react";
import { IconCheck, IconShare } from "./ui";

// Native share sheet on phones (WhatsApp etc.), clipboard fallback on desktop.
export function ShareButton({ path, text }: { path: string; text: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = location.origin + path;
    if (navigator.share) {
      try { await navigator.share({ text, url }); } catch {} // user cancelled
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button type="button" onClick={share} className="btn">
      {copied ? <><IconCheck className="size-6" /> Link copied</> : <><IconShare className="size-6" /> Share invite link</>}
    </button>
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Silver scratch-off panel over the result. Clears itself once ~half is scratched.
export function Scratch({ children, onReveal }: { children: ReactNode; onReveal?: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const reveal = () => { setDone(true); onReveal?.(); };

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const paint = () => {
      const { width: w, height: h } = c.getBoundingClientRect();
      const dpr = devicePixelRatio || 1;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.scale(dpr, dpr);
      const foil = ctx.createLinearGradient(0, 0, w, h);
      foil.addColorStop(0, "#b8bdc2");
      foil.addColorStop(0.45, "#eceff1");
      foil.addColorStop(0.55, "#d9dde0");
      foil.addColorStop(1, "#a9afb5");
      ctx.fillStyle = foil;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgb(255 255 255 / .35)"; // fine diagonal grain
      for (let x = -h; x < w; x += 5) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke(); }
      const face = getComputedStyle(c).getPropertyValue("--font-shoulders") || "sans-serif";
      ctx.fillStyle = "#5d646b";
      ctx.textAlign = "center";
      ctx.font = `900 32px ${face}`;
      ctx.fillText("SCRATCH HERE", w / 2, h / 2 + 4);
      ctx.font = `700 14px ${face}`;
      ctx.fillText("WITH YOUR FINGER", w / 2, h / 2 + 28);
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "#000"; // opaque, so a scratch removes foil fully
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.lineWidth = 40;
    };
    document.fonts.ready.then(paint);
  }, []);

  const last = useRef<{ x: number; y: number } | null>(null);
  const at = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const move = (e: React.PointerEvent) => {
    if (!last.current) return;
    const ctx = canvas.current!.getContext("2d")!;
    const p = at(e);
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };
  const end = () => {
    if (!last.current) return;
    last.current = null;
    const c = canvas.current!;
    const px = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let clear = 0, n = 0;
    for (let i = 3; i < px.length; i += 64) { n++; if (px[i] === 0) clear++; }
    if (clear / n > 0.45) reveal();
  };

  return (
    <div>
      <div className="relative overflow-hidden rounded-lg border-2 border-ink/10 bg-white select-none">
        {children}
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute inset-0 size-full cursor-grab touch-none transition-opacity duration-700 ${done ? "pointer-events-none opacity-0" : ""}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = at(e); move(e); }}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        />
      </div>
      {!done && (
        <button type="button" onClick={reveal} className="btn-quiet mt-2">
          Reveal without scratching
        </button>
      )}
    </div>
  );
}

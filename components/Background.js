"use client";
import { useEffect, useRef } from "react";

// Performance notes: no per-frame CSS-variable writes (they restyle the whole page),
// pointer effects use transforms only, lines are batched into a few strokes,
// and --hue is only updated (quantised) while scrolling.
export default function Background() {
  const cv = useRef(null), ring = useRef(null), dot = useRef(null), spot = useRef(null);

  useEffect(() => {
    const c = cv.current, g = c.getContext("2d"), root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(pointer: fine)").matches;
    let w, h, raf, P = [], hue = 255, last = -1;
    const dpr = Math.min(devicePixelRatio || 1, fine ? 2 : 1.5);
    const m = { x: -999, y: -999 }, r = { x: -999, y: -999 }, s = { x: innerWidth / 2, y: innerHeight / 3 };

    const setHue = () => {
      const max = document.body.scrollHeight - innerHeight || 1;
      hue = 255 + Math.min(1, Math.max(0, scrollY / max)) * 110;
      const q = Math.round(hue / 2) * 2;
      if (q !== last) { last = q; root.style.setProperty("--hue", q); }
    };
    const init = () => {
      w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      c.style.width = w + "px"; c.style.height = h + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(fine ? 105 : 50, Math.floor((w * h) / 14000));
      P = Array.from({ length: n }, () => {
        const bx = (Math.random() - 0.5) * 0.4, by = (Math.random() - 0.5) * 0.4;
        return { x: Math.random() * w, y: Math.random() * h, vx: bx, vy: by, bx, by, r: Math.random() * 1.5 + 0.7 };
      });
      setHue();
    };
    const move = (e) => { m.x = e.clientX; m.y = e.clientY; };
    const leave = () => { m.x = m.y = -999; };
    const down = () => {
      for (const p of P) {
        const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1;
        if (d < 260) { p.vx += (dx / d) * 5; p.vy += (dy / d) * 5; }
      }
    };

    const tick = () => {
      g.clearRect(0, 0, w, h);
      const col = `hsl(${hue.toFixed(0)},95%,72%)`;
      for (const p of P) {
        const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
        if (d2 < 28900 && d2 > 0) { const d = Math.sqrt(d2), f = (170 - d) / 170; p.vx += (dx / d) * f * 0.3; p.vy += (dy / d) * f * 0.3; }
        p.vx += (p.bx - p.vx) * 0.03; p.vy += (p.by - p.vy) * 0.03;
        if (!reduce) { p.x += p.vx; p.y += p.vy; }
        if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
      }
      const L = [[], [], []], M = [[], []];
      for (let i = 0; i < P.length; i++) {
        const a = P[i];
        for (let j = i + 1; j < P.length; j++) {
          const b = P[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 15625) { const d = Math.sqrt(d2); L[d < 45 ? 0 : d < 85 ? 1 : 2].push(a.x, a.y, b.x, b.y); }
        }
        const dx = a.x - m.x, dy = a.y - m.y, d2 = dx * dx + dy * dy;
        if (d2 < 36100) M[d2 < 9025 ? 0 : 1].push(a.x, a.y);
      }
      g.strokeStyle = col; g.lineWidth = 1;
      const al = [0.3, 0.17, 0.07];
      L.forEach((arr, k) => {
        if (!arr.length) return;
        g.globalAlpha = al[k]; g.beginPath();
        for (let q = 0; q < arr.length; q += 4) { g.moveTo(arr[q], arr[q + 1]); g.lineTo(arr[q + 2], arr[q + 3]); }
        g.stroke();
      });
      M.forEach((arr, k) => {
        if (!arr.length) return;
        g.globalAlpha = k ? 0.3 : 0.7; g.beginPath();
        for (let q = 0; q < arr.length; q += 2) { g.moveTo(arr[q], arr[q + 1]); g.lineTo(m.x, m.y); }
        g.stroke();
      });
      g.globalAlpha = 0.85; g.fillStyle = col; g.beginPath();
      for (const p of P) { g.moveTo(p.x + p.r, p.y); g.arc(p.x, p.y, p.r, 0, 6.283); }
      g.fill();

      r.x += (m.x - r.x) * 0.16; r.y += (m.y - r.y) * 0.16;
      if (m.x > -900) { s.x += (m.x - s.x) * 0.08; s.y += (m.y - s.y) * 0.08; }
      if (ring.current) ring.current.style.transform = `translate3d(${r.x}px,${r.y}px,0)`;
      if (dot.current) dot.current.style.transform = `translate3d(${m.x}px,${m.y}px,0)`;
      if (spot.current) spot.current.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
      raf = requestAnimationFrame(tick);
    };

    init(); tick();
    addEventListener("resize", init);
    addEventListener("scroll", setHue, { passive: true });
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", init);
      removeEventListener("scroll", setHue);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      document.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <>
      <div className="bg" aria-hidden="true">
        <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
        <div className="grid" /><div className="spot" ref={spot} />
        <canvas ref={cv} />
      </div>
      <div className="cursor ring" ref={ring} aria-hidden="true" />
      <div className="cursor dot" ref={dot} aria-hidden="true" />
    </>
  );
}

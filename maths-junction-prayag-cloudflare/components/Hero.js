"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

// Floating glass balls with maths symbols. Plain canvas, no libraries.
// Pauses when off screen and stays still when the phone asks for reduced motion.
export default function Hero() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext("2d"), hero = c.parentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const col = ["#0071e3", "#2997ff", "#bf5af2", "#ff375f", "#ff9f0a", "#f5f5f7", "#3a3a3c"];
    const sym = ["π", "√", "∑", "+", "÷", "×", "%", "∞", "=", "Δ"];
    let W, H, balls = [], m = { x: -999, y: -999 }, vis = true, raf = 0, w = innerWidth;
    function size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      const n = W < 700 ? 22 : 40;
      balls = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * W, y: Math.random() * H, z: 0.35 + Math.random() * 0.9, vx: 0, vy: 0,
        p: Math.random() * 6.3, c: col[i % col.length], s: i % 2 ? sym[(i >> 1) % sym.length] : ""
      })).sort((a, b) => a.z - b.z);
      if (still) frame(0);
    }
    function frame(t) {
      if (vis) {
        g.clearRect(0, 0, W, H);
        for (const b of balls) {
          const r = (W < 700 ? 30 : 52) * b.z, dx = b.x - m.x, dy = b.y - m.y, q = Math.hypot(dx, dy) || 1;
          if (q < 170) { b.vx += (dx / q) * (170 - q) * 0.012; b.vy += (dy / q) * (170 - q) * 0.012; }
          b.vx *= 0.94; b.vy *= 0.94;
          if (!still) { b.x += b.vx + Math.cos(t / 2400 + b.p) * 0.25 * b.z; b.y += b.vy + Math.sin(t / 1900 + b.p) * 0.3 * b.z; }
          if (b.x < -r) b.x = W + r; if (b.x > W + r) b.x = -r; if (b.y < -r) b.y = H + r; if (b.y > H + r) b.y = -r;
          const gr = g.createRadialGradient(b.x - r * 0.35, b.y - r * 0.4, r * 0.05, b.x, b.y, r);
          gr.addColorStop(0, "#fff"); gr.addColorStop(0.25, b.c); gr.addColorStop(1, "#050507");
          g.globalAlpha = Math.min(1, 0.35 + b.z * 0.55); g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill();
          if (b.s) { g.fillStyle = "#fff"; g.font = `600 ${r * 0.85}px system-ui`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(b.s, b.x, b.y); }
        }
        g.globalAlpha = 1;
      }
      if (!still) raf = requestAnimationFrame(frame);
    }
    const move = (e) => { const r = c.getBoundingClientRect(); m = { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const away = () => { m = { x: -999, y: -999 }; };
    hero.addEventListener("pointermove", move); hero.addEventListener("pointerdown", move);
    ["pointerleave", "pointerup", "pointercancel"].forEach((n) => hero.addEventListener(n, away));
    const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; });
    io.observe(c);
    const onResize = () => { if (innerWidth !== w) { w = innerWidth; size(); } };
    addEventListener("resize", onResize);
    size();
    if (!still) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", onResize);
      hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerdown", move);
      ["pointerleave", "pointerup", "pointercancel"].forEach((n) => hero.removeEventListener(n, away));
    };
  }, []);
  return (
    <header className="hero">
      <canvas id="scene" ref={ref} aria-hidden="true" />
      <div className="hero-in">
        <h1>Maths,<br /><span className="grad">made simple.</span></h1>
        <p>Learn • Practice • Master — with Prashant Sir</p>
        <Link className="btn" href="/tests">Start a free test</Link>
        <Link className="btn ghost" href="/maths">Explore classes</Link>
      </div>
    </header>
  );
}

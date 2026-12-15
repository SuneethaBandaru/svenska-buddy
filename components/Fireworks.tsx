"use client";

import { useEffect, useRef } from "react";

const colours = ["#fecc02", "#ffffff", "#7cc4ff", "#ff8fab", "#8ee6a8"];

type Rocket = { x: number; y: number; vy: number; targetY: number; colour: string };
type Spark = { x: number; y: number; px: number; py: number; vx: number; vy: number; life: number; maxLife: number; colour: string; size: number };

const random = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

const SHOW_TIME = 5000;
const LAST_LAUNCH = 2500;

export default function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let frame = 0;
    let lastLaunch = 0;
    let visible = true;
    let startTime = 0;

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = width * ratio;
      canvas!.height = height * ratio;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    
    function avoidAreas() {
      const box = canvas!.getBoundingClientRect();
      return Array.from(canvas!.parentElement?.querySelectorAll("[data-fireworks-avoid]") ?? []).map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left - box.left - 40, right: r.right - box.left + 40, top: r.top - box.top - 40, bottom: r.bottom - box.top + 40 };
      });
    }

    function launch() {
      const areas = avoidAreas();
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 15; tries++) {
        x = random(width * 0.03, width * 0.97);
        y = random(height * 0.08, height * 0.8);
        if (!areas.some((a) => x > a.left && x < a.right && y > a.top && y < a.bottom)) break;
      }
      rockets.push({ x, y: height, vy: random(-14, -10), targetY: y, colour: pick(colours) });
    }

    function explode(r: Rocket) {
      const count = Math.round(random(70, 100));
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = random(2.5, 6.5);
        const maxLife = random(70, 110);
        sparks.push({
          x: r.x,
          y: r.y,
          px: r.x,
          py: r.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: maxLife,
          maxLife,
          colour: Math.random() < 0.7 ? r.colour : pick(colours),
          size: random(1.8, 3.2),
        });
      }
    }

    function draw(time: number) {
      if (startTime === 0) startTime = time;
      const elapsed = time - startTime;

      if (elapsed > SHOW_TIME) {
        ctx!.clearRect(0, 0, width, height);
        return;
      }

      frame = requestAnimationFrame(draw);
      if (!visible || document.hidden) return;

      if (elapsed < LAST_LAUNCH && time - lastLaunch > random(250, 550)) {
        launch();
        if (Math.random() < 0.6) launch();
        lastLaunch = time;
      }

      ctx!.clearRect(0, 0, width, height);
      ctx!.globalCompositeOperation = "lighter";

      rockets = rockets.filter((r) => {
        r.y += r.vy;
        r.vy *= 0.99;
        ctx!.fillStyle = r.colour;
        ctx!.fillRect(r.x - 1.5, r.y, 3, 14);
        if (r.y <= r.targetY || r.vy > -1) {
          explode(r);
          return false;
        }
        return true;
      });

      sparks = sparks.filter((s) => {
        s.px = s.x;
        s.py = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.97;
        s.vy = s.vy * 0.97 + 0.05;
        s.life -= 1;
        ctx!.globalAlpha = Math.max(s.life / s.maxLife, 0);
        ctx!.strokeStyle = s.colour;
        ctx!.lineWidth = s.size;
        ctx!.beginPath();
        ctx!.moveTo(s.px - s.vx * 2, s.py - s.vy * 2);
        ctx!.lineTo(s.x, s.y);
        ctx!.stroke();
        ctx!.fillStyle = s.colour;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx!.fill();
        return s.life > 0;
      });

      ctx!.globalAlpha = 1;
      ctx!.globalCompositeOperation = "source-over";
    }

    resize();
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);

    
    const visibilityObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
          })
        : null;
    visibilityObserver?.observe(canvas);

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
    };
  }, []);

  return (
    <canvas ref={canvasRef} aria-hidden="true" data-testid="fireworks"
      className="pointer-events-none absolute inset-0 h-full w-full" />
  );
}

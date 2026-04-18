"use client";

import { useEffect, useRef } from "react";

export function WaveformVisualizer({
  analyser,
  active,
  bars = 48,
}: {
  analyser: AnalyserNode | null;
  active: boolean;
  bars?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const buffer = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const gap = 6 * dpr;
      const barW = (w - gap * (bars - 1)) / bars;

      let values: number[];
      if (active && analyser && buffer) {
        analyser.getByteFrequencyData(buffer);
        values = [];
        const step = Math.floor(buffer.length / bars);
        for (let i = 0; i < bars; i++) {
          let sum = 0;
          for (let j = 0; j < step; j++) sum += buffer[i * step + j];
          values.push(sum / step / 255);
        }
      } else {
        values = new Array(bars).fill(0).map((_, i) => {
          return 0.05 + 0.04 * Math.sin(i / 3 + Date.now() / 800);
        });
      }

      for (let i = 0; i < bars; i++) {
        const v = values[i];
        const barH = Math.max(3 * dpr, v * h * 0.9);
        const x = i * (barW + gap);
        const y = (h - barH) / 2;
        ctx.fillStyle = active ? "#6366F1" : "#CBD5E1";
        const r = Math.min(barW / 2, 4 * dpr);
        roundRect(ctx, x, y, barW, barH, r);
        ctx.fill();
      }
      rafRef.current = requestAnimationFrame(render);
    };
    rafRef.current = requestAnimationFrame(render);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [analyser, active, bars]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-16"
      aria-hidden
    />
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

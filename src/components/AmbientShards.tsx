"use client";

import { useEffect, useRef } from "react";

interface Shard {
  x: number;
  y: number;
  size: number;
  angle: number;
  rotation: number;
  speedX: number;
  speedY: number;
  color: string;
}

const SHARD_COLORS = [
  "rgba(137, 106, 189, 0.46)",
  "rgba(168, 85, 247, 0.4)",
  "rgba(62, 198, 182, 0.28)",
  "rgba(216, 174, 82, 0.24)",
];

export function AmbientShards() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      console.error("Ambient shard animation requires a 2D canvas context.");
      return;
    }
    const context = canvas.getContext("2d");
    if (!context) {
      console.error("Ambient shard animation requires a 2D canvas context.");
      return;
    }
    const canvasElement = canvas;
    const drawingContext = context;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let shards: Shard[] = [];
    let frameId = 0;
    let isReducedMotion = reducedMotion.matches;

    function resizeCanvas() {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvasElement.width = Math.round(width * pixelRatio);
      canvasElement.height = Math.round(height * pixelRatio);
      drawingContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = Math.min(
        1300,
        Math.max(420, Math.round((width * height) / 1700)),
      );
      shards = Array.from({ length: count }, (_, index) => {
        const seed = index + 1;
        const fraction = (value: number) => value - Math.floor(value);
        return {
          x: fraction(Math.sin(seed * 127.1) * 43758.5453) * width,
          y: fraction(Math.sin(seed * 311.7) * 24634.6345) * height,
          size: 1.8 + fraction(Math.sin(seed * 74.7) * 13841.679) * 5.2,
          angle: fraction(Math.sin(seed * 53.3) * 19642.349) * Math.PI * 2,
          rotation: (fraction(Math.sin(seed * 18.9) * 8147.13) - 0.5) * 0.006,
          speedX: (fraction(Math.sin(seed * 87.2) * 12031.72) - 0.5) * 0.3,
          speedY: 0.1 + fraction(Math.sin(seed * 42.6) * 36712.91) * 0.28,
          color: SHARD_COLORS[index % SHARD_COLORS.length],
        };
      });
    }

    function render() {
      drawingContext.clearRect(0, 0, width, height);

      for (const shard of shards) {
        if (!isReducedMotion) {
          shard.x += shard.speedX;
          shard.y += shard.speedY;
          shard.angle += shard.rotation;

          if (shard.y > height + shard.size * 2) shard.y = -shard.size * 2;
          if (shard.x > width + shard.size * 2) shard.x = -shard.size * 2;
          if (shard.x < -shard.size * 2) shard.x = width + shard.size * 2;
        }

        drawingContext.save();
        drawingContext.translate(shard.x, shard.y);
        drawingContext.rotate(shard.angle);
        drawingContext.beginPath();
        drawingContext.moveTo(0, -shard.size);
        drawingContext.lineTo(shard.size * 0.7, shard.size);
        drawingContext.lineTo(-shard.size * 0.7, shard.size * 0.55);
        drawingContext.closePath();
        drawingContext.fillStyle = shard.color;
        drawingContext.fill();
        drawingContext.restore();
      }

      if (!isReducedMotion) {
        frameId = window.requestAnimationFrame(render);
      }
    }

    function handleMotionPreferenceChange() {
      window.cancelAnimationFrame(frameId);
      isReducedMotion = reducedMotion.matches;
      render();
    }

    function handleResize() {
      resizeCanvas();
      if (isReducedMotion) render();
    }

    function handleVisibilityChange() {
      window.cancelAnimationFrame(frameId);
      if (!document.hidden) render();
    }

    resizeCanvas();
    render();
    window.addEventListener("resize", handleResize);
    reducedMotion.addEventListener("change", handleMotionPreferenceChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      reducedMotion.removeEventListener("change", handleMotionPreferenceChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}

"use client";

import { useEffect, useRef } from "react";

interface MosaicTile {
  readonly sourceX: number;
  readonly sourceY: number;
  readonly sourceWidth: number;
  readonly sourceHeight: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly scatterX: number;
  readonly scatterY: number;
  readonly rotation: number;
}

interface FloatingShard {
  x: number;
  y: number;
  size: number;
  angle: number;
  rotation: number;
  speedX: number;
  speedY: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  color: string;
}

interface HoloMosaicProps {
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly introKey: number;
  readonly startDelay: number;
  readonly onIntroComplete: () => void;
}

const INTRO_DURATION = 2400;
const TILE_SIZE = 28;
const METAL_COLOR = "rgba(232, 235, 241, 0.28)";
const SHARD_COLORS = [
  "rgba(168, 85, 247, 0.58)",
  "rgba(137, 106, 189, 0.62)",
  "rgba(62, 198, 182, 0.38)",
  "rgba(232, 235, 241, 0.35)",
];

export function HoloMosaic({
  imageSrc,
  imageAlt,
  introKey,
  startDelay,
  onIntroComplete,
}: HoloMosaicProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onIntroCompleteRef = useRef(onIntroComplete);

  useEffect(() => {
    onIntroCompleteRef.current = onIntroComplete;
  }, [onIntroComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      console.error("Holo mosaic requires a 2D canvas context.");
      onIntroCompleteRef.current();
      return;
    }
    const context = canvas.getContext("2d");
    if (!context) {
      console.error("Holo mosaic requires a 2D canvas context.");
      onIntroCompleteRef.current();
      return;
    }
    const canvasElement = canvas;
    const drawingContext = context;

    const image = new window.Image();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let tiles: MosaicTile[] = [];
    let floatingShards: FloatingShard[] = [];
    let frameId = 0;
    const introStartedAt = performance.now();
    let introComplete = false;
    let isReducedMotion = reducedMotion.matches;
    let pointerX = -1;
    let pointerY = -1;
    let pulseX = -1;
    let pulseY = -1;
    let pulseStartedAt = 0;

    function resizeCanvas() {
      const bounds = canvasElement.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvasElement.width = Math.round(width * pixelRatio);
      canvasElement.height = Math.round(height * pixelRatio);
      drawingContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      if (!width || !height) return;

      const hasImage = image.naturalWidth > 0 && image.naturalHeight > 0;
      const scale = hasImage
        ? Math.min(width / image.naturalWidth, height / image.naturalHeight)
        : 1;
      const imageWidth = hasImage ? image.naturalWidth * scale : width;
      const imageHeight = hasImage ? image.naturalHeight * scale : height;
      const imageLeft = (width - imageWidth) / 2;
      const imageTop = (height - imageHeight) / 2;
      const columns = Math.max(1, Math.ceil(imageWidth / TILE_SIZE));
      const rows = Math.max(1, Math.ceil(imageHeight / TILE_SIZE));
      const tileWidth = imageWidth / columns;
      const tileHeight = imageHeight / rows;

      tiles = Array.from({ length: columns * rows }, (_, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const seed = index + 1;
        const fraction = (value: number) => value - Math.floor(value);
        const x = imageLeft + column * tileWidth;
        const y = imageTop + row * tileHeight;

        return {
          sourceX: hasImage ? (column / columns) * image.naturalWidth : 0,
          sourceY: hasImage ? (row / rows) * image.naturalHeight : 0,
          sourceWidth: hasImage ? image.naturalWidth / columns : 0,
          sourceHeight: hasImage ? image.naturalHeight / rows : 0,
          x,
          y,
          width: tileWidth,
          height: tileHeight,
          scatterX: (fraction(Math.sin(seed * 127.1) * 43758.5453) - 0.5) * width * 0.6,
          scatterY: (fraction(Math.sin(seed * 311.7) * 24634.6345) - 0.5) * height * 0.6,
          rotation: (fraction(Math.sin(seed * 53.3) * 19642.349) - 0.5) * 0.7,
        };
      });

      const emptyRegions = [
        { x: 0, y: 0, width, height: imageTop },
        { x: 0, y: imageTop + imageHeight, width, height: height - imageTop - imageHeight },
        { x: 0, y: imageTop, width: imageLeft, height: imageHeight },
        { x: imageLeft + imageWidth, y: imageTop, width: width - imageLeft - imageWidth, height: imageHeight },
      ].filter((region) => region.width > 4 && region.height > 4);
      const emptyArea = emptyRegions.reduce(
        (total, region) => total + region.width * region.height,
        0,
      );
      const shardCount = Math.min(180, Math.floor(emptyArea / 3200));
      floatingShards = Array.from({ length: shardCount }, (_, index) => {
        const seed = index + columns * rows + 1;
        const fraction = (value: number) => value - Math.floor(value);
        const areaPosition =
          fraction(Math.sin(seed * 127.1) * 43758.5453) * emptyArea;
        let areaSoFar = 0;
        const region =
          emptyRegions.find((candidate) => {
            areaSoFar += candidate.width * candidate.height;
            return areaPosition < areaSoFar;
          }) ?? emptyRegions[emptyRegions.length - 1];

        return {
          x: region.x + fraction(Math.sin(seed * 311.7) * 24634.6345) * region.width,
          y: region.y + fraction(Math.sin(seed * 74.7) * 13841.679) * region.height,
          size: 2 + fraction(Math.sin(seed * 53.3) * 19642.349) * 7,
          angle: fraction(Math.sin(seed * 18.9) * 8147.13) * Math.PI * 2,
          rotation: (fraction(Math.sin(seed * 42.6) * 36712.91) - 0.5) * 0.004,
          speedX: (fraction(Math.sin(seed * 87.2) * 12031.72) - 0.5) * 0.18,
          speedY: 0.08 + fraction(Math.sin(seed * 64.8) * 28371.17) * 0.2,
          minX: region.x,
          maxX: region.x + region.width,
          minY: region.y,
          maxY: region.y + region.height,
          color: SHARD_COLORS[index % SHARD_COLORS.length],
        };
      });
    }

    function render(timestamp: number) {
      drawingContext.fillStyle = "#120f17";
      drawingContext.fillRect(0, 0, width, height);

      const hasImage = image.complete && image.naturalWidth > 0;

      const progress = isReducedMotion
        ? 1
        : Math.max(
            0,
            Math.min(1, (timestamp - introStartedAt - startDelay) / INTRO_DURATION),
          );
      const hasStarted = isReducedMotion || timestamp - introStartedAt >= startDelay;
      const easedProgress = 1 - (1 - progress) ** 3;
      const shimmer = timestamp * 0.00025;
      const pulseProgress = Math.min(1, (timestamp - pulseStartedAt) / 900);

      for (const shard of floatingShards) {
        if (!isReducedMotion) {
          shard.x += shard.speedX;
          shard.y += shard.speedY;
          shard.angle += shard.rotation;

          if (shard.x < shard.minX) shard.x = shard.maxX;
          if (shard.x > shard.maxX) shard.x = shard.minX;
          if (shard.y < shard.minY) shard.y = shard.maxY;
          if (shard.y > shard.maxY) shard.y = shard.minY;
        }

        drawingContext.save();
        drawingContext.translate(shard.x, shard.y);
        drawingContext.rotate(shard.angle);
        drawingContext.beginPath();
        drawingContext.moveTo(0, -shard.size);
        drawingContext.lineTo(shard.size * 0.8, shard.size);
        drawingContext.lineTo(-shard.size * 0.65, shard.size * 0.55);
        drawingContext.closePath();
        drawingContext.fillStyle = shard.color;
        drawingContext.fill();
        drawingContext.restore();
      }

      for (const [index, tile] of tiles.entries()) {
        const offsetX = tile.scatterX * (1 - easedProgress);
        const offsetY = tile.scatterY * (1 - easedProgress);
        const rotation = tile.rotation * (1 - easedProgress);
        const centerX = tile.x + tile.width / 2 + offsetX;
        const centerY = tile.y + tile.height / 2 + offsetY;
        const gapX = Math.min(1.7, tile.width * 0.08);
        const gapY = Math.min(1.7, tile.height * 0.08);

        drawingContext.save();
        drawingContext.globalAlpha = hasStarted
          ? hasImage
            ? Math.max(0.3, Math.min(1, progress * 1.7))
            : 0.25 + progress * 0.75
          : 0;
        drawingContext.translate(centerX, centerY);
        drawingContext.rotate(rotation);
        if (hasImage) {
          drawingContext.drawImage(
            image,
            tile.sourceX,
            tile.sourceY,
            tile.sourceWidth,
            tile.sourceHeight,
            -tile.width / 2 + gapX / 2,
            -tile.height / 2 + gapY / 2,
            tile.width - gapX,
            tile.height - gapY,
          );
        } else {
          drawingContext.fillStyle = SHARD_COLORS[index % SHARD_COLORS.length];
          drawingContext.fillRect(
            -tile.width / 2 + gapX / 2,
            -tile.height / 2 + gapY / 2,
            tile.width - gapX,
            tile.height - gapY,
          );
        }

        const pointerDistance = Math.hypot(pointerX - centerX, pointerY - centerY);
        const pointerGlow = Math.max(0, 1 - pointerDistance / 260) * 0.2;
        const tilePhase = (tile.x + tile.y) * 0.003;
        const light = (Math.sin(shimmer * 8 + tilePhase) + 1) / 2;
        drawingContext.globalCompositeOperation = "screen";
        drawingContext.fillStyle = `rgba(168, 85, 247, ${0.04 + light * 0.12 + pointerGlow})`;
        drawingContext.fillRect(
          -tile.width / 2 + gapX / 2,
          -tile.height / 2 + gapY / 2,
          tile.width - gapX,
          tile.height - gapY,
        );

        if (pulseStartedAt > 0) {
          const pulseRadius = pulseProgress * Math.max(width, height) * 0.9;
          const pulseDistance = Math.hypot(tile.x - pulseX, tile.y - pulseY);
          const pulseLight = Math.max(0, 1 - Math.abs(pulseDistance - pulseRadius) / 75);
          if (pulseLight > 0) {
            drawingContext.fillStyle = `rgba(232, 235, 241, ${pulseLight * (1 - pulseProgress) * 0.38})`;
            drawingContext.fillRect(
              -tile.width / 2 + gapX / 2,
              -tile.height / 2 + gapY / 2,
              tile.width - gapX,
              tile.height - gapY,
            );
          }
        }

        drawingContext.globalCompositeOperation = "source-over";
        drawingContext.strokeStyle = METAL_COLOR;
        drawingContext.lineWidth = 0.35;
        drawingContext.strokeRect(
          -tile.width / 2 + gapX / 2,
          -tile.height / 2 + gapY / 2,
          tile.width - gapX,
          tile.height - gapY,
        );
        drawingContext.restore();
      }

      if (progress === 1 && !introComplete) {
        introComplete = true;
        onIntroCompleteRef.current();
      }

      if (!isReducedMotion) {
        frameId = window.requestAnimationFrame(render);
      }
    }

    function handlePointerMove(event: PointerEvent) {
      const bounds = canvasElement.getBoundingClientRect();
      pointerX = event.clientX - bounds.left;
      pointerY = event.clientY - bounds.top;
    }

    function handlePointerLeave() {
      pointerX = -1;
      pointerY = -1;
    }

    function handlePointerDown(event: PointerEvent) {
      const bounds = canvasElement.getBoundingClientRect();
      pulseX = event.clientX - bounds.left;
      pulseY = event.clientY - bounds.top;
      pulseStartedAt = performance.now();
    }

    function handleMotionPreferenceChange() {
      window.cancelAnimationFrame(frameId);
      isReducedMotion = reducedMotion.matches;
      render(performance.now());
    }

    function handleVisibilityChange() {
      window.cancelAnimationFrame(frameId);
      if (!document.hidden) render(performance.now());
    }

    image.onload = () => {
      resizeCanvas();
      if (isReducedMotion) render(performance.now());
    };
    image.onerror = () => {
      console.error(`Unable to load Holo Mosaic image: ${imageSrc}`);
      onIntroCompleteRef.current();
    };
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
      if (isReducedMotion) render(performance.now());
    });
    resizeObserver.observe(canvasElement);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("pointerdown", handlePointerDown);
    reducedMotion.addEventListener("change", handleMotionPreferenceChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    resizeCanvas();
    render(performance.now());
    image.src = imageSrc;

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      reducedMotion.removeEventListener("change", handleMotionPreferenceChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      image.onload = null;
      image.onerror = null;
    };
  }, [imageSrc, introKey, startDelay]);

  return (
    <div
      role="img"
      aria-label={imageAlt}
      className="pointer-events-none absolute inset-0"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}

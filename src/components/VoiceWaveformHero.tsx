"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { SITE } from "@/lib/site";

const RAIL_FUNCTIONS = [
  "git.commit",
  "audio.init",
  "parse.char",
  "voice.sync",
  "build.line",
  "mic.check",
] as const;

const WAVE_BAR_COUNT = 72;

// Deterministic bar heights so SSR HTML and client hydration match identically
const HERO_BARS = Array.from({ length: WAVE_BAR_COUNT }, (_, i) => {
  const waveA = Math.abs(Math.sin(i * 0.42 + 0.3));
  const waveB = Math.abs(Math.cos(i * 0.21));
  const heightPct = Number((18 + waveA * 60 + waveB * 22).toFixed(2));
  const cluster = Math.floor(i / 9) % 2 === 1;
  return { id: i, heightPct, isPink: cluster && i % 9 >= 2 && i % 9 <= 6 };
});

const MINI_ROW_BARS = Array.from({ length: 28 }, (_, i) =>
  Number((22 + Math.abs(Math.sin(i * 0.65 + 0.4)) * 74).toFixed(2)),
);

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function VoiceWaveformHero({ projectCount }: { projectCount: number }) {
  const prefersReducedMotion = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [replayKey, setReplayKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showCaptions, setShowCaptions] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const words = SITE.displayName.trim().toUpperCase().split(/\s+/).filter(Boolean);
  let runningIndex = 0;
  const indexedWords = words.map((word) => ({
    word,
    chars: Array.from(word).map((char) => {
      const idx = runningIndex;
      runningIndex += 1;
      const fnName = RAIL_FUNCTIONS[idx % RAIL_FUNCTIONS.length];
      return {
        char,
        idx,
        railCall: `${fnName}("${char}")`,
      };
    }),
  }));

  const totalLetters = runningIndex;
  const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  async function handleToggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    setAudioNotice(null);
    try {
      await audio.play();
    } catch {
      setIsPlaying(false);
      setAudioNotice(
        "TODO: Add your recording at public/audio/voice-reel.mp3 to enable playback.",
      );
    }
  }

  function handleSeek(nextValue: number) {
    const audio = audioRef.current;
    if (!audio || duration <= 0) return;
    audio.currentTime = nextValue;
    setCurrentTime(nextValue);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Hairline Blueprint Hero Frame */}
      <section
        aria-label="Introduction and voice waveform"
        className="relative border border-rule bg-surface-deep px-4 pt-8 pb-7 sm:px-8 sm:pt-10 sm:pb-9"
      >
        {/* Old-school drafting corner ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2 border-brass"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -right-px h-4 w-4 border-t-2 border-r-2 border-brass"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px -left-px h-4 w-4 border-b-2 border-l-2 border-brass"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2 border-brass"
        />

        {/* Top control row */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tracking-[0.18em] text-muted sm:mb-10">
          <span>
            <span className="text-brass">●</span> DROP SEQUENCE //{" "}
            {totalLetters} CHAR{totalLetters === 1 ? "" : "S"}
          </span>

          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="border border-rule bg-surface px-2.5 py-1 text-[10px] tracking-[0.14em] text-ivory transition-colors hover:border-brass hover:text-brass"
          >
            [ REPLAY DROP ]
          </button>
        </div>

        {/* Accessible name heading for screen readers & SEO */}
        <h1 className="sr-only">{SITE.displayName}</h1>

        {/* Mechanical Split-Flap Dropping Letters Stage */}
        <div
          key={replayKey}
          aria-hidden="true"
          className="flex flex-wrap items-end justify-center gap-x-8 gap-y-10 pt-2 sm:pt-12"
        >
          {indexedWords.map((group, wordIdx) => (
            <div
              key={`${group.word}-${wordIdx}`}
              className="flex flex-nowrap items-end gap-1.5 sm:gap-2.5"
            >
              {group.chars.map(({ char, idx, railCall }) => {
                const dropDelay = prefersReducedMotion ? 0 : idx * 0.11;
                return (
                  <div
                    key={`${char}-${idx}`}
                    className="relative flex flex-col items-center"
                  >
                    {/* Teal vertical code rail visible above each letter tile */}
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0.9, scaleY: 1 }
                          : { opacity: 0, scaleY: 0.25 }
                      }
                      animate={{ opacity: 0.9, scaleY: 1 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.35,
                        delay: dropDelay,
                        ease: "easeOut",
                      }}
                      className="mb-2 hidden origin-top flex-col items-center sm:flex"
                    >
                      <span className="vertical-code font-mono text-[10px] tracking-[0.06em] text-teal">
                        {railCall}
                      </span>
                      <span className="mt-1 h-5 w-px bg-teal/60" />
                    </motion.div>

                    {/* Split-flap letter tile */}
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? { y: 0, opacity: 1 }
                          : { y: -88, opacity: 0 }
                      }
                      animate={{ y: 0, opacity: 1 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : {
                              type: "spring",
                              stiffness: 420,
                              damping: 26,
                              mass: 0.9,
                              delay: dropDelay,
                            }
                      }
                      className="flap-tile relative flex h-14 w-10 flex-col overflow-hidden rounded-[4px] sm:h-20 sm:w-14 md:h-24 md:w-16 lg:h-[104px] lg:w-[74px]"
                    >
                      <div className="flap-tile-upper flex-1" />
                      <div className="flex-1" />

                      {/* Corner mechanical rivets */}
                      <span className="absolute top-1 left-1 h-1 w-1 rounded-full bg-brass-dim" />
                      <span className="absolute top-1 right-1 h-1 w-1 rounded-full bg-brass-dim" />
                      <span className="absolute bottom-1 left-1 h-1 w-1 rounded-full bg-brass-dim" />
                      <span className="absolute bottom-1 right-1 h-1 w-1 rounded-full bg-brass-dim" />

                      {/* Engraved ivory letter */}
                      <span className="absolute inset-0 flex items-center justify-center font-slab text-3xl font-bold leading-none text-ivory sm:text-5xl md:text-[56px] lg:text-[64px]">
                        {char}
                      </span>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Brass Baseplate / Impact Rail */}
        <div className="brass-plate relative mx-auto mt-3 flex h-3.5 max-w-5xl items-center justify-between rounded-[2px] px-3">
          {Array.from({ length: 7 }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-brass-dim/70"
            />
          ))}
        </div>

        {/* Signature Hero Waveform */}
        <div
          aria-hidden="true"
          className="relative mx-auto mt-2 flex h-16 max-w-5xl items-center justify-between gap-[2px] px-1 sm:h-20 sm:gap-[3px]"
        >
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-brass-dim/40" />
          {HERO_BARS.map((bar) => {
            const barRatio = bar.id / Math.max(WAVE_BAR_COUNT - 1, 1);
            const passed = isPlaying && barRatio <= progress;
            const barColor = passed
              ? "bg-teal"
              : bar.isPink
                ? "bg-pink"
                : "bg-brass";

            return (
              <motion.span
                key={bar.id}
                style={{ height: `${bar.heightPct}%` }}
                animate={
                  isPlaying && !prefersReducedMotion
                    ? {
                        scaleY: [1, 0.55, 1.08, 0.72, 1],
                      }
                    : { scaleY: 1 }
                }
                transition={
                  isPlaying && !prefersReducedMotion
                    ? {
                        duration: 0.75 + (bar.id % 5) * 0.12,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "easeInOut",
                      }
                    : { duration: 0.25 }
                }
                className={`w-full max-w-[4px] origin-center rounded-full ${barColor} ${
                  passed ? "opacity-100" : "opacity-85"
                }`}
              />
            );
          })}
        </div>

        {/* Concise first-person tagline */}
        <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-relaxed text-muted sm:text-[15px]">
          {SITE.tagline}
        </p>
      </section>

      {/* Three-Column Workbench Strip (varied roles, solid surfaces) */}
      <section
        aria-label="Codebase, voice console, and soundstage overview"
        className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        {/* 01 // THE CODEBASE */}
        <article
          id="codebase"
          className="flex flex-col justify-between border border-rule border-t-2 border-t-teal bg-surface p-5 lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em]">
              <h2 className="font-semibold text-brass">01 // THE CODEBASE</h2>
              <span className="text-teal">APP ROUTER</span>
            </div>

            <pre className="mt-4 overflow-x-auto border border-rule bg-canvas p-3 font-mono text-[11.5px] leading-relaxed text-ivory/90">
              <code>
                <span className="text-pink">export const</span>{" "}
                <span className="text-ivory">portfolio</span> = {"{\n"}
                {"  "}name:{" "}
                <span className="text-brass">&quot;{SITE.displayName}&quot;</span>,
                {"\n"}
                {"  "}stack:{" "}
                <span className="text-teal">
                  [&quot;Next.js&quot;, &quot;TS&quot;, &quot;MDX&quot;]
                </span>
                ,{"\n"}
                {"  "}projects:{" "}
                <Link href="/projects" className="text-brass hover:text-brass-hi">
                  &quot;{projectCount} indexed →&quot;
                </Link>
                ,
                {"\n"}
                {"}"};
              </code>
            </pre>

            <ul className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10px] tracking-[0.08em] text-ivory/85">
              {SITE.stackChips.map((chip) => (
                <li
                  key={chip}
                  className="border border-rule bg-canvas px-2 py-1"
                >
                  {chip}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 border-t border-rule pt-3 font-mono text-[10px] tracking-[0.14em] text-muted">
            <span className="text-teal">●</span> STRICT TS · STATIC CSP ENABLED
          </p>
        </article>

        {/* CENTER // HEAR MY VOICE CONSOLE */}
        <article className="flex flex-col justify-between border border-rule border-t-2 border-t-brass bg-surface p-5 lg:col-span-4">
          <audio
            ref={audioRef}
            src={SITE.voiceReel.src}
            preload="none"
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d)) setDuration(d);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() => {
              setIsPlaying(false);
              setAudioNotice(
                "TODO: Drop your audio file at public/audio/voice-reel.mp3.",
              );
            }}
          >
            <track
              kind="captions"
              src={SITE.voiceReel.captionsSrc}
              srcLang="en"
              label="English captions"
              default
            />
          </audio>

          <div>
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em]">
              <h2 className="font-semibold text-brass">VOICE CONSOLE</h2>
              <span className="text-muted">NO AUTOPLAY</span>
            </div>

            <button
              type="button"
              onClick={() => void handleToggleAudio()}
              aria-pressed={isPlaying}
              className="brass-button mt-5 flex w-full items-center justify-center gap-2.5 rounded-[3px] px-4 py-3 font-mono text-xs font-bold tracking-[0.16em] uppercase transition-colors"
            >
              {isPlaying ? (
                <svg
                  aria-hidden="true"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                >
                  <rect x="1" y="1" width="3.5" height="10" />
                  <rect x="7.5" y="1" width="3.5" height="10" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                >
                  <polygon points="2,1 11,6 2,11" />
                </svg>
              )}
              <span>{isPlaying ? "Pause voice" : "Hear my voice"}</span>
            </button>

            <div className="mt-4 flex items-center gap-3 font-mono text-[11px] text-muted">
              <span>{formatSeconds(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 1}
                step={0.1}
                value={duration > 0 ? currentTime : 0}
                onChange={(e) => handleSeek(Number(e.target.value))}
                disabled={duration <= 0}
                aria-label="Seek voice reel"
                className="audio-scrubber flex-1 disabled:cursor-not-allowed disabled:opacity-45"
              />
              <span>{duration > 0 ? formatSeconds(duration) : "--:--"}</span>
            </div>

            {audioNotice ? (
              <p
                role="status"
                className="mt-3 border border-brass-dim/60 bg-canvas px-3 py-2 font-mono text-[11px] text-brass"
              >
                {audioNotice}
              </p>
            ) : null}

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowCaptions((prev) => !prev)}
                aria-expanded={showCaptions}
                className="font-mono text-[10px] tracking-[0.14em] text-teal underline decoration-teal/40 underline-offset-4 hover:decoration-teal"
              >
                {showCaptions ? "HIDE TRANSCRIPT" : "READ TRANSCRIPT / CAPTIONS"}
              </button>

              {showCaptions ? (
                <p className="mt-2 border border-rule bg-canvas p-3 text-xs leading-relaxed text-ivory/85">
                  {SITE.voiceReel.transcript}
                </p>
              ) : null}
            </div>
          </div>

          <p className="mt-5 border-t border-rule pt-3 font-mono text-[10px] tracking-[0.14em] text-muted">
            <span className={isPlaying ? "text-pink" : "text-brass-dim"}>●</span>{" "}
            {isPlaying ? "PLAYING" : "STANDBY"} · CAPTIONS TRACK LINKED
          </p>
        </article>

        {/* 02 // THE SOUNDSTAGE */}
        <article className="flex flex-col justify-between border border-rule border-t-2 border-t-pink bg-surface p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em]">
              <h2 className="font-semibold text-brass">02 // THE SOUNDSTAGE</h2>
              <Link
                href="/stage-and-voice"
                className="text-pink hover:underline"
              >
                OPEN →
              </Link>
            </div>

            <ul className="mt-4 divide-y divide-rule border-y border-rule">
              {SITE.soundstageRows.map((row, rowIdx) => (
                <li key={row.id}>
                  <Link
                    href={row.href}
                    className="group flex items-center justify-between gap-3 py-3 transition-colors hover:bg-canvas/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[11px] font-semibold tracking-[0.08em] text-ivory group-hover:text-pink">
                        {row.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {row.detail}
                      </p>
                    </div>

                    <div
                      aria-hidden="true"
                      className="flex h-6 shrink-0 items-center gap-[1.5px]"
                    >
                      {MINI_ROW_BARS.map((h, i) => (
                        <span
                          key={i}
                          style={{
                            height: `${Math.max(18, ((h + rowIdx * 17) % 90))}%`,
                          }}
                          className="w-[1.5px] bg-pink/65 group-hover:bg-pink"
                        />
                      ))}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 border-t border-rule pt-3 font-mono text-[10px] tracking-[0.14em] text-muted">
            <span className="text-pink">●</span> ANCHORING &amp; DUBBING ·
            CAPTIONS ON
          </p>
        </article>
      </section>
    </div>
  );
}

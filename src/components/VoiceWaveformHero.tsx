"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { HoloMosaic } from "@/components/HoloMosaic";
import { SelectedWork } from "@/components/SelectedWork";
import type { Project } from "@/lib/mdx";
import { SITE } from "@/lib/site";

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

const STAGE_IMAGES = [
  {
    id: "portfolio2",
    src: "/images/portfolio2.jpeg",
    alt: "A speaker onstage holding a microphone, seen from behind.",
    startDelay: 0,
  },
  {
    id: "portfolio",
    src: "/images/portfolio.jpeg",
    alt: "A speaker holding a microphone and addressing an audience.",
    startDelay: 1800,
  },
  {
    id: "portfolio1",
    src: "/images/portfolio1.jpeg",
    alt: "A speaker holding a microphone in a lit auditorium.",
    startDelay: 900,
  },
] as const;

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function VoiceWaveformHero({ projects }: { projects: readonly Project[] }) {
  const prefersReducedMotion = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const voiceRevealRef = useRef<HTMLDivElement | null>(null);
  const userInteractedRef = useRef(false);
  const hasAutoScrolledRef = useRef(false);

  const [replayKey, setReplayKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showCaptions, setShowCaptions] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [completedPanels, setCompletedPanels] = useState<string[]>([]);
  const [nameAnimationFinished, setNameAnimationFinished] = useState(false);
  const [waveEntered, setWaveEntered] = useState(false);
  const introComplete = completedPanels.length === STAGE_IMAGES.length;
  const taglineWords = SITE.tagline.split(",").map((word) => word.trim());

  const words = SITE.displayName.trim().toUpperCase().split(/\s+/).filter(Boolean);
  let runningIndex = 0;
  const indexedWords = words.map((word) => ({
    word,
    chars: Array.from(word).map((char) => {
      const idx = runningIndex;
      runningIndex += 1;
      return { char, idx };
    }),
  }));

  const totalLetters = runningIndex;
  const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  useEffect(() => {
    const markUserIntent = () => {
      userInteractedRef.current = true;
    };

    window.addEventListener("wheel", markUserIntent, { passive: true });
    window.addEventListener("touchstart", markUserIntent, { passive: true });
    window.addEventListener("pointerdown", markUserIntent);
    window.addEventListener("keydown", markUserIntent);

    return () => {
      window.removeEventListener("wheel", markUserIntent);
      window.removeEventListener("touchstart", markUserIntent);
      window.removeEventListener("pointerdown", markUserIntent);
      window.removeEventListener("keydown", markUserIntent);
    };
  }, []);

  useEffect(() => {
    if (!nameAnimationFinished) return;
    const target = voiceRevealRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setWaveEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(target);

    return () => observer.disconnect();
  }, [nameAnimationFinished]);

  useEffect(() => {
    const target = voiceRevealRef.current;
    if (
      !nameAnimationFinished ||
      !target ||
      hasAutoScrolledRef.current ||
      userInteractedRef.current
    ) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      if (userInteractedRef.current || hasAutoScrolledRef.current) return;
      hasAutoScrolledRef.current = true;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [nameAnimationFinished, prefersReducedMotion]);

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

        {/* Accessible name heading for screen readers & SEO */}
        <h1 className="sr-only">{SITE.displayName}</h1>

        <div className="-mx-4 -mt-8 mb-6 h-[260px] overflow-hidden border-y border-rule bg-[#120f17] sm:-mx-8 sm:-mt-10 sm:h-[600px]">
          <div className="relative h-full">
            <div
              role="group"
              aria-label="Stage photos, shown left, right, then center"
              className="grid h-full grid-cols-3"
            >
              {STAGE_IMAGES.map((image, index) => (
                <div
                  key={image.id}
                  className={`relative min-w-0 border-r border-rule last:border-r-0 ${
                    index === 1 ? "order-2" : index === 2 ? "order-3" : ""
                  }`}
                >
                  <HoloMosaic
                    imageSrc={image.src}
                    imageAlt={image.alt}
                    introKey={replayKey}
                    startDelay={image.startDelay}
                    onIntroComplete={() =>
                      setCompletedPanels((current) =>
                        current.includes(image.id)
                          ? current
                          : [...current, image.id],
                      )
                    }
                  />
                </div>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-canvas/45"
            />

            <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.14em] text-ivory sm:inset-x-5 sm:bottom-4 sm:text-[11px]">
              <span className="border border-rule/80 bg-canvas/85 px-2.5 py-1.5">
                <span className="text-brass">●</span> DROP SEQUENCE //{" "}
                {totalLetters} CHAR{totalLetters === 1 ? "" : "S"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setCompletedPanels([]);
                  setNameAnimationFinished(false);
                  setReplayKey((key) => key + 1);
                }}
                className="border border-rule bg-canvas/85 px-2.5 py-1.5 transition-colors hover:border-brass hover:text-brass"
              >
                [ REPLAY DROP ]
              </button>
            </div>

            {introComplete ? (
              <div key={replayKey} aria-hidden="true" className="absolute inset-0 z-10">
                {indexedWords.map((group, wordIdx) => (
                  <div
                    key={`${group.word}-${wordIdx}`}
                    className={`absolute inset-x-0 ${
                      wordIdx === 0 ? "top-[12%]" : "top-[54%]"
                    } grid grid-cols-7 items-end px-1 sm:px-2`}
                  >
                    {group.chars.map(({ char, idx }) => {
                      const dropDelay = prefersReducedMotion ? 0 : idx * 0.24;
                      return (
                        <div
                          key={`${char}-${idx}`}
                          className="flex min-w-0 justify-center"
                        >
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
                                    stiffness: 230,
                                    damping: 26,
                                    mass: 1.2,
                                    delay: dropDelay,
                                  }
                            }
                            onAnimationComplete={() => {
                              if (idx === totalLetters - 1) {
                                setNameAnimationFinished(true);
                              }
                            }}
                            className="flap-tile relative flex h-12 w-[88%] max-w-11 flex-col overflow-hidden rounded-[4px] sm:h-20 sm:max-w-[72px] md:h-24 md:max-w-24 lg:h-[104px] lg:max-w-[120px]"
                          >
                            <div className="flap-tile-upper flex-1" />
                            <div className="flex-1" />
                            <span className="absolute top-1 left-1 h-1 w-1 rounded-full bg-brass-dim" />
                            <span className="absolute top-1 right-1 h-1 w-1 rounded-full bg-brass-dim" />
                            <span className="absolute bottom-1 left-1 h-1 w-1 rounded-full bg-brass-dim" />
                            <span className="absolute right-1 bottom-1 h-1 w-1 rounded-full bg-brass-dim" />
                            <span className="absolute inset-0 flex items-center justify-center font-slab text-2xl font-bold leading-none text-ivory sm:text-3xl md:text-4xl">
                              {char}
                            </span>
                          </motion.div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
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
          id="voice-intro"
          ref={voiceRevealRef}
          className="scroll-mt-20"
        >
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
                    isPlaying && waveEntered && !prefersReducedMotion
                      ? { scaleY: [1, 0.55, 1.08, 0.72, 1] }
                      : {
                          scaleY: waveEntered ? 1 : 0.03,
                          opacity: waveEntered ? 0.85 : 0.2,
                        }
                  }
                  transition={
                    isPlaying && waveEntered && !prefersReducedMotion
                      ? {
                          duration: 0.75 + (bar.id % 5) * 0.12,
                          repeat: Number.POSITIVE_INFINITY,
                          ease: "easeInOut",
                        }
                      : waveEntered && !prefersReducedMotion
                        ? {
                            type: "spring",
                            stiffness: 180,
                            damping: 22,
                            delay: bar.id * 0.018,
                          }
                        : { duration: 0 }
                  }
                  className={`w-full max-w-[4px] origin-center rounded-full ${barColor} ${
                    passed ? "opacity-100" : "opacity-85"
                  }`}
                />
              );
            })}
          </div>

          <p className="mx-auto mt-5 flex flex-wrap justify-center gap-x-2 font-slab text-xl font-semibold text-ivory sm:text-2xl">
            {taglineWords.map((word, index) => (
              <motion.span
                key={`${word}-${index}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: -28 }
                }
                animate={
                  waveEntered
                    ? { opacity: 1, y: 0 }
                    : prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: -28 }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 150,
                        damping: 18,
                        delay: 1.4 + index * 0.38,
                      }
                }
                className="inline-block"
              >
                {`${word}${index < taglineWords.length - 1 ? "," : ""}`}
              </motion.span>
            ))}
          </p>
        </div>
      </section>

      {/* Three-Column Workbench Strip (varied roles, solid surfaces) */}
      <section
        aria-label="Codebase, voice console, and soundstage overview"
        className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <article
          id="codebase"
          className="flex flex-col justify-between border border-rule border-t-2 border-t-teal bg-surface p-5 lg:col-span-12"
        >
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em]">
              <h2 className="font-semibold text-brass">THE CODEBASE</h2>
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
                <Link href="#project-demos" className="text-brass hover:text-brass-hi">
                  &quot;open demos below →&quot;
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

          <SelectedWork projects={projects} />

          <p className="mt-5 border-t border-rule pt-3 font-mono text-[10px] tracking-[0.14em] text-muted">
            <span className="text-teal">●</span> STRICT TS · STATIC CSP ENABLED
          </p>
        </article>

        {/* CENTER // HEAR MY VOICE CONSOLE */}
        <article className="flex flex-col justify-between border border-rule border-t-2 border-t-brass bg-surface p-5 lg:col-span-6">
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
        <article className="flex flex-col justify-between border border-rule border-t-2 border-t-pink bg-surface p-5 lg:col-span-6">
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

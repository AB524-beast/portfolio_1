import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Stage & Voice",
  description:
    "Selected stage photographs of Amartya Bhaskar, software developer, dubber, and voice actor.",
  alternates: {
    canonical: "/stage-and-voice",
  },
};

const stagePhotos = [
  {
    src: "/images/portfolio2.jpeg",
    alt: "Amartya Bhaskar speaking on stage while holding a microphone.",
  },
  {
    src: "/images/portfolio1.jpeg",
    alt: "Amartya Bhaskar addressing an audience in an auditorium.",
  },
  {
    src: "/images/portfolio.jpeg",
    alt: "Amartya Bhaskar speaking to an audience with a microphone.",
  },
];

export default function StageAndVoicePage() {
  return (
    <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="border-b border-rule pb-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-teal">
          STAGE &amp; VOICE
        </p>
        <h1 className="mt-2 font-slab text-3xl font-bold text-ivory sm:text-4xl">
          Stage photographs
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          A selection of photographs from Amartya Bhaskar&apos;s stage
          appearances.
        </p>
      </header>

      <section
        aria-label="Stage photographs of Amartya Bhaskar"
        className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {stagePhotos.map((photo) => (
          <figure key={photo.src} className="border border-rule bg-surface p-2">
            <div className="relative aspect-[4/3] overflow-hidden bg-surface-deep">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
            <figcaption className="px-2 py-3 text-xs leading-relaxed text-muted">
              {photo.alt}
            </figcaption>
          </figure>
        ))}
      </section>
    </article>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { Project, ProjectAccent } from "@/lib/mdx";

const accentColors: Record<ProjectAccent, string> = {
  gold: "text-brass",
  teal: "text-teal",
  pink: "text-pink",
};

const accentBorders: Record<ProjectAccent, string> = {
  gold: "border-t-brass",
  teal: "border-t-teal",
  pink: "border-t-pink",
};

function MediaSlot({
  project,
  priority = false,
  label,
}: {
  project: Project;
  priority?: boolean;
  label: string;
}) {
  const { coverImage, coverAlt } = project.frontmatter;

  if (coverImage && coverAlt) {
    return (
      <Image
        src={coverImage}
        alt={coverAlt}
        fill
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover"
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`${label}: screenshot TODO`}
      className="absolute inset-0 flex items-center justify-center border border-dashed border-brass-dim bg-canvas/60 px-6 text-center"
    >
      <div>
        <p className="font-mono text-[10px] tracking-[0.16em] text-brass">
          MEDIA SLOT // TODO
        </p>
        <p className="mt-2 text-xs text-muted">{label}</p>
      </div>
    </div>
  );
}

export function SelectedWork({ projects }: { projects: readonly Project[] }) {
  const [first, second, third, fourth] = projects;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
      <header className="mb-5 flex items-end justify-between border-b border-rule pb-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-teal">
            03 // SELECTED WORK
          </p>
          <h2 className="mt-1 font-slab text-2xl font-bold text-ivory sm:text-3xl">
            Built systems
          </h2>
        </div>
        <Link
          href="/projects"
          className="font-mono text-[10px] tracking-[0.14em] text-brass hover:text-brass-hi"
        >
          FULL INDEX →
        </Link>
      </header>

      {first ? (
        <article
          className={`grid overflow-hidden border border-rule border-t-2 ${accentBorders[first.frontmatter.accent]} bg-surface lg:grid-cols-12`}
        >
          <div className="p-5 sm:p-7 lg:col-span-7">
            <p className={`font-mono text-[10px] tracking-[0.14em] ${accentColors[first.frontmatter.accent]}`}>
              01 // {first.frontmatter.context}
            </p>
            <h3 className="mt-3 max-w-2xl font-slab text-3xl font-bold text-ivory sm:text-4xl">
              {first.frontmatter.title}
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              {first.frontmatter.subtitle}
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/85">
              {first.frontmatter.summary}
            </p>

            <dl className="mt-6 grid grid-cols-2 border-y border-rule sm:grid-cols-4">
              {first.frontmatter.metrics.map((metric) => (
                <div key={metric.label} className="border-r border-rule px-3 py-3 last:border-r-0">
                  <dd className={`font-mono text-lg font-bold ${accentColors[first.frontmatter.accent]}`}>
                    {metric.value}
                  </dd>
                  <dt className="mt-1 text-[10px] leading-tight text-muted">
                    {metric.label}
                  </dt>
                </div>
              ))}
            </dl>

            <Link
              href={`/projects/${first.slug}`}
              className="brass-button mt-6 inline-flex rounded-[3px] px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.14em]"
            >
              READ CASE STUDY →
            </Link>
          </div>

          <div className="relative min-h-72 border-t border-rule lg:col-span-5 lg:border-t-0 lg:border-l">
            <MediaSlot
              project={first}
              priority
              label="Floor-plan audit interface screenshot"
            />
          </div>
        </article>
      ) : null}

      {second || third ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          {second ? (
            <article
              className={`border border-rule border-t-2 ${accentBorders[second.frontmatter.accent]} bg-surface lg:col-span-7`}
            >
              <div className="grid sm:grid-cols-2">
                <div className="p-5 sm:p-6">
                  <p className={`font-mono text-[10px] tracking-[0.14em] ${accentColors[second.frontmatter.accent]}`}>
                    02 // {second.frontmatter.context}
                  </p>
                  <h3 className="mt-3 font-slab text-2xl font-bold text-ivory">
                    {second.frontmatter.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {second.frontmatter.summary}
                  </p>
                  <Link
                    href={`/projects/${second.slug}`}
                    className="mt-5 inline-block font-mono text-[10px] tracking-[0.12em] text-brass hover:text-brass-hi"
                  >
                    VIEW PROJECT →
                  </Link>
                </div>
                <div className="relative min-h-64 border-t border-rule sm:border-t-0 sm:border-l">
                  <MediaSlot
                    project={second}
                    label="2D SVG editor and 3D model view"
                  />
                </div>
              </div>
            </article>
          ) : null}

          {third ? (
            <article
              className={`border border-rule border-t-2 ${accentBorders[third.frontmatter.accent]} bg-surface p-5 sm:p-6 lg:col-span-5`}
            >
              <p className={`font-mono text-[10px] tracking-[0.14em] ${accentColors[third.frontmatter.accent]}`}>
                03 // {third.frontmatter.context}
              </p>
              <h3 className="mt-3 font-slab text-2xl font-bold text-ivory">
                {third.frontmatter.title}
              </h3>
              <ol className="mt-5 divide-y divide-rule border-y border-rule">
                {["Inspect schema", "Generate SQL", "Execute query", "Summarize / correct"].map((step, index) => (
                  <li key={step} className="grid grid-cols-[34px_1fr] items-center py-2.5">
                    <span className="font-mono text-[10px] text-brass-dim">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm text-ivory/85">{step}</span>
                  </li>
                ))}
              </ol>
              <Link
                href={`/projects/${third.slug}`}
                className="mt-5 inline-block font-mono text-[10px] tracking-[0.12em] text-brass hover:text-brass-hi"
              >
                VIEW PROJECT →
              </Link>
            </article>
          ) : null}
        </div>
      ) : null}

      {fourth ? (
        <article className="mt-5 border-y border-rule py-4">
          <Link
            href={`/projects/${fourth.slug}`}
            className="grid items-center gap-3 sm:grid-cols-[64px_1fr_180px_32px]"
          >
            <span className="font-mono text-[10px] text-brass-dim">
              04
            </span>
            <div>
              <h3 className="font-slab text-xl font-bold text-ivory">
                {fourth.frontmatter.title}
              </h3>
              <p className="mt-1 text-xs text-muted">
                {fourth.frontmatter.summary}
              </p>
            </div>
            <span className="font-mono text-[9px] tracking-[0.12em] text-pink">
              {fourth.frontmatter.status}
            </span>
            <span className="font-mono text-lg text-brass">→</span>
          </Link>
        </article>
      ) : null}
    </section>
  );
}

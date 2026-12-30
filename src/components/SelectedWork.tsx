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

export function SelectedWork({ projects }: { projects: readonly Project[] }) {
  return (
    <section id="project-demos" className="mt-5 border-t border-rule pt-4">
      <header className="mb-5 flex items-end justify-between border-b border-rule pb-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-teal">
            PROJECT DEMOS
          </p>
          <h2 className="mt-1 font-slab text-2xl font-bold text-ivory sm:text-3xl">
            Choose a demo
          </h2>
        </div>
        <Link
          href="/projects"
          className="font-mono text-[10px] tracking-[0.14em] text-brass hover:text-brass-hi"
        >
          FULL PROJECT INDEX →
        </Link>
      </header>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {projects.map((project) => {
          const cardClassName = `relative flex h-full min-h-44 flex-col border border-rule border-t-2 ${accentBorders[project.frontmatter.accent]} bg-surface p-4 text-left transition duration-200 ease-out hover:z-10 hover:scale-[1.04] hover:border-brass focus-visible:z-10 focus-visible:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none`;

          return (
            <li key={project.slug} className="min-w-0">
              {project.frontmatter.demoUrl ? (
                <a
                  href={project.frontmatter.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.frontmatter.title} demo in a new tab`}
                  className={cardClassName}
                >
                  <CardContent project={project} />
                </a>
              ) : (
                <Link
                  href={`/projects/${project.slug}`}
                  aria-label={`Read about ${project.frontmatter.title}`}
                  className={cardClassName}
                >
                  <CardContent project={project} />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CardContent({ project }: { project: Project }) {
  const { frontmatter } = project;

  return (
    <>
      <span className="font-mono text-[9px] tracking-[0.14em] text-muted">
        {frontmatter.context}
      </span>
      <h3 className="mt-3 font-slab text-lg font-bold leading-snug text-ivory">
        {frontmatter.title}
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        {frontmatter.summary}
      </p>
      <span
        className={`mt-auto pt-5 font-mono text-[9px] tracking-[0.12em] ${accentColors[frontmatter.accent]}`}
      >
        {frontmatter.demoUrl
          ? `${frontmatter.demoLabel ?? "OPEN DEMO"} →`
          : "READ PROJECT →"}
      </span>
    </>
  );
}

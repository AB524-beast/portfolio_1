import type { Metadata } from "next";
import Link from "next/link";
import { getAllProjects } from "@/lib/mdx";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore Amartya Bhaskar's projects in computer vision, AI agents, 3D tools, and data analysis.",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsPage() {
  const projects = getAllProjects();

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="border-b border-rule pb-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-teal">
          02 // PROJECT ARCHIVE
        </p>
        <h1 className="mt-2 font-slab text-4xl font-bold text-ivory sm:text-5xl">
          Projects
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Systems, tools, and experiments. Verification and missing sources stay explicit.
        </p>
      </header>

      <div className="mt-5 border-t border-rule">
        {projects.map((project, index) => (
          <article
            key={project.slug}
            className="border-b border-rule"
          >
            <Link
              href={`/projects/${project.slug}`}
              className="group grid gap-3 py-5 sm:grid-cols-[56px_1.5fr_1fr_32px] sm:items-start"
            >
              <span className="font-mono text-[11px] text-brass-dim">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="font-slab text-xl font-bold text-ivory group-hover:text-brass">
                  {project.frontmatter.title}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {project.frontmatter.subtitle}
                </p>
              </div>
              <div>
                <p className="font-mono text-[9px] tracking-[0.12em] text-teal">
                  {project.frontmatter.context}
                </p>
                <p className="mt-2 font-mono text-[9px] text-muted">
                  {project.frontmatter.status}
                </p>
              </div>
              <span className="font-mono text-lg text-brass" aria-hidden="true">
                →
              </span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

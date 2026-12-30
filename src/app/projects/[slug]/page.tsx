import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import type { ReactNode } from "react";
import { getAllProjects, getProjectBySlug } from "@/lib/mdx";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: project.frontmatter.title,
    description: project.frontmatter.summary,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      type: "article",
      title: project.frontmatter.title,
      description: project.frontmatter.summary,
    },
    twitter: {
      card: "summary_large_image",
      title: project.frontmatter.title,
      description: project.frontmatter.summary,
      images: ["/opengraph-image"],
    },
  };
}

const mdxComponents = {
  h2: ({ children }: { children?: ReactNode }) => (
    <h2 className="mt-8 border-b border-rule pb-2 font-slab text-2xl font-bold text-ivory">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: ReactNode }) => (
    <h3 className="mt-6 font-slab text-xl font-bold text-brass">{children}</h3>
  ),
  p: ({ children }: { children?: ReactNode }) => (
    <p className="mt-4 text-sm leading-7 text-ivory/85">{children}</p>
  ),
  ul: ({ children }: { children?: ReactNode }) => (
    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-ivory/85">
      {children}
    </ul>
  ),
  ol: ({ children }: { children?: ReactNode }) => (
    <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-ivory/85">
      {children}
    </ol>
  ),
  strong: ({ children }: { children?: ReactNode }) => (
    <strong className="font-semibold text-brass-hi">{children}</strong>
  ),
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const { frontmatter } = project;

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/projects"
        className="font-mono text-[10px] tracking-[0.14em] text-muted hover:text-brass"
      >
        ← PROJECT INDEX
      </Link>

      <header className="mt-5 border-b border-rule pb-6">
        <p className="font-mono text-[10px] tracking-[0.16em] text-teal">
          {frontmatter.context}
        </p>
        <h1 className="mt-3 max-w-4xl font-slab text-4xl font-bold text-ivory sm:text-5xl">
          {frontmatter.title}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
          {frontmatter.subtitle}
        </p>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] tracking-[0.08em] text-muted">
          <span>TIMEFRAME // {frontmatter.timeframe}</span>
          <span>STATUS // {frontmatter.status}</span>
        </div>
      </header>

      {frontmatter.metrics.length > 0 ? (
        <dl className="mt-6 grid grid-cols-2 border-y border-rule sm:grid-cols-4">
          {frontmatter.metrics.map((metric) => (
            <div
              key={metric.label}
              className="border-r border-rule px-4 py-4 last:border-r-0"
            >
              <dd className="font-mono text-xl font-bold text-brass">
                {metric.value}
              </dd>
              <dt className="mt-1 text-[10px] text-muted">{metric.label}</dt>
            </div>
          ))}
        </dl>
      ) : null}

      {frontmatter.coverImage && frontmatter.coverAlt ? (
        <div className="relative mt-6 min-h-72 border border-rule bg-surface-deep sm:min-h-[420px]">
          <Image
            src={frontmatter.coverImage}
            alt={frontmatter.coverAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        {frontmatter.demoUrl ? (
          <a
            href={frontmatter.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="brass-button rounded-[3px] px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.12em]"
          >
            {frontmatter.demoLabel ?? "OPEN DEMO"} →
          </a>
        ) : null}
        {frontmatter.repoUrl ? (
          <a
            href={frontmatter.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-rule bg-surface px-4 py-2.5 font-mono text-[10px] tracking-[0.12em] text-teal hover:border-teal"
          >
            VIEW SOURCE →
          </a>
        ) : null}
      </div>

      {frontmatter.stack.length > 0 ? (
        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technology stack">
          {frontmatter.stack.map((item) => (
            <li
              key={item}
              className="border border-rule bg-surface px-2 py-1 font-mono text-[10px] text-ivory/85"
            >
              {item}
            </li>
          ))}
        </ul>
      ) : null}

      <section className="mt-8">
        <MDXRemote source={project.body} components={mdxComponents} />
      </section>
    </article>
  );
}

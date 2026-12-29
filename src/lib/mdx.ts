import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type ProjectLayout = "feature" | "workbench" | "brief";
export type ProjectAccent = "gold" | "teal" | "pink";

export interface ProjectMetric {
  readonly label: string;
  readonly value: string;
}

export interface ProjectFrontmatter {
  readonly order: number;
  readonly title: string;
  readonly subtitle: string;
  readonly context: string;
  readonly timeframe: string;
  readonly status: string;
  readonly layout: ProjectLayout;
  readonly accent: ProjectAccent;
  readonly stack: readonly string[];
  readonly metrics: readonly ProjectMetric[];
  readonly repoUrl: string | null;
  readonly demoUrl: string | null;
  readonly demoLabel: string | null;
  readonly coverImage: string | null;
  readonly coverAlt: string | null;
  readonly summary: string;
  readonly gaps: readonly string[];
}

export interface Project {
  readonly slug: string;
  readonly frontmatter: ProjectFrontmatter;
  readonly body: string;
}

const projectsDirectory = path.resolve(process.cwd(), "content", "projects");
const slugPattern = /^[a-z0-9-]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(record: Record<string, unknown>, key: string, slug: string): string {
  const value = record[key];
  if (typeof value !== "string") {
    throw new Error(`Invalid "${key}" in project "${slug}": expected string.`);
  }
  return value;
}

function requireNumber(record: Record<string, unknown>, key: string, slug: string): number {
  const value = record[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Invalid "${key}" in project "${slug}": expected number.`);
  }
  return value;
}

function requireStringArray(record: Record<string, unknown>, key: string, slug: string): readonly string[] {
  const value = record[key];
  if (!Array.isArray(value) || !value.every((item): item is string => typeof item === "string")) {
    throw new Error(`Invalid "${key}" in project "${slug}": expected string[].`);
  }
  return value;
}

function optionalHttpsUrl(record: Record<string, unknown>, key: string, slug: string): string | null {
  const value = record[key];
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new Error(`Invalid "${key}" in project "${slug}": expected https URL or null.`);
  }
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") throw new Error("URL must use https.");
    return value;
  } catch {
    throw new Error(`Invalid "${key}" in project "${slug}": expected an https:// URL or null.`);
  }
}

function optionalNullableString(record: Record<string, unknown>, key: string, slug: string): string | null {
  const value = record[key];
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new Error(`Invalid "${key}" in project "${slug}": expected string or null.`);
  }
  return value;
}

function parseMetrics(record: Record<string, unknown>, slug: string): readonly ProjectMetric[] {
  const value = record.metrics;
  if (!Array.isArray(value)) {
    throw new Error(`Invalid "metrics" in project "${slug}": expected array.`);
  }
  return value.map((metric) => {
    if (!isRecord(metric)) throw new Error(`Invalid metric in project "${slug}".`);
    return {
      label: requireString(metric, "label", slug),
      value: requireString(metric, "value", slug),
    };
  });
}

function parseFrontmatter(data: unknown, slug: string): ProjectFrontmatter {
  if (!isRecord(data)) throw new Error(`Invalid frontmatter in project "${slug}".`);

  const layout = data.layout;
  if (layout !== "feature" && layout !== "workbench" && layout !== "brief") {
    throw new Error(`Invalid "layout" in project "${slug}".`);
  }
  const accent = data.accent;
  if (accent !== "gold" && accent !== "teal" && accent !== "pink") {
    throw new Error(`Invalid "accent" in project "${slug}".`);
  }

  return {
    order: requireNumber(data, "order", slug),
    title: requireString(data, "title", slug),
    subtitle: requireString(data, "subtitle", slug),
    context: requireString(data, "context", slug),
    timeframe: requireString(data, "timeframe", slug),
    status: requireString(data, "status", slug),
    layout,
    accent,
    stack: requireStringArray(data, "stack", slug),
    metrics: parseMetrics(data, slug),
    repoUrl: optionalHttpsUrl(data, "repoUrl", slug),
    demoUrl: optionalHttpsUrl(data, "demoUrl", slug),
    demoLabel: optionalNullableString(data, "demoLabel", slug),
    coverImage: optionalNullableString(data, "coverImage", slug),
    coverAlt: optionalNullableString(data, "coverAlt", slug),
    summary: requireString(data, "summary", slug),
    gaps: requireStringArray(data, "gaps", slug),
  };
}

function resolveProjectPath(filename: string, slug: string): string {
  const resolved = path.resolve(projectsDirectory, filename);
  const relative = path.relative(projectsDirectory, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Project path escapes content/projects/: ${slug}`);
  }
  return resolved;
}

export function getAllProjects(): readonly Project[] {
  if (!fs.existsSync(projectsDirectory)) return [];

  return fs
    .readdirSync(projectsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"))
    .map((entry) => {
      const slug = entry.name.slice(0, -4);
      if (!slugPattern.test(slug)) throw new Error(`Invalid project slug: "${slug}"`);
      const filePath = resolveProjectPath(entry.name, slug);
      const parsed = matter(fs.readFileSync(filePath, "utf8"));
      return {
        slug,
        frontmatter: parseFrontmatter(parsed.data, slug),
        body: parsed.content,
      };
    })
    .sort((a, b) => a.frontmatter.order - b.frontmatter.order);
}

export function getProjectBySlug(slug: string): Project | null {
  if (!slugPattern.test(slug)) return null;
  const filePath = resolveProjectPath(`${slug}.mdx`, slug);
  if (!fs.existsSync(filePath)) return null;

  const parsed = matter(fs.readFileSync(filePath, "utf8"));
  return {
    slug,
    frontmatter: parseFrontmatter(parsed.data, slug),
    body: parsed.content,
  };
}
import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/mdx";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/projects", "/stage-and-voice", "/contact"];
  const projectRoutes = getAllProjects().map(
    (project) => `/projects/${project.slug}`,
  );

  return [...routes, ...projectRoutes].map((route) => ({
    url: new URL(route, SITE.siteUrl).toString(),
  }));
}
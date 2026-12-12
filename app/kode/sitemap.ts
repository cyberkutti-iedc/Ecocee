import type { MetadataRoute } from "next";
import { ALL_DOC_TOPICS } from "./docs-data";
import {
  getKodeAdrs,
  getKodeErrors,
  getKodeSpecChapters,
} from "../../lib/kode-repo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://kode.ecocee.in";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/guide/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/examples/`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/errors/`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/reference/`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/decisions/`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/status/`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/benchmarks/`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/showcase/`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];

  const guideRoutes: MetadataRoute.Sitemap = ALL_DOC_TOPICS.map((topic) => ({
    url: `${baseUrl}/guide/${topic.slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const errorRoutes: MetadataRoute.Sitemap = getKodeErrors().map((err) => ({
    url: `${baseUrl}/errors/${err.code}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const specRoutes: MetadataRoute.Sitemap = getKodeSpecChapters().map((ch) => ({
    url: `${baseUrl}/reference/${ch.slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const adrRoutes: MetadataRoute.Sitemap = getKodeAdrs().map((adr) => ({
    url: `${baseUrl}/decisions/${adr.slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  return [
    ...staticRoutes,
    ...guideRoutes,
    ...errorRoutes,
    ...specRoutes,
    ...adrRoutes,
  ];
}

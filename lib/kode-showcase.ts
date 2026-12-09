import showcaseData from "@/content/kode-showcase.json";

export type ShowcaseCategory =
  | "all"
  | "applications"
  | "developer-tools"
  | "libraries"
  | "cli-utilities"
  | "experiments";

export interface ShowcaseContributor {
  name: string;
  githubUsername: string;
  githubUrl: string;
}

export interface ShowcaseProject {
  id: string;
  name: string;
  description: string;
  category: Exclude<ShowcaseCategory, "all">;
  repoUrl: string;
  demoUrl?: string;
  screenshotUrl?: string;
  screenshotAlt?: string;
  contributor: ShowcaseContributor;
  kodeVersion: string;
  tags: string[];
  approved: boolean;
  submittedAt: string;
}

export interface ShowcaseFeed {
  repository: string;
  updatedAt: string;
  projects: ShowcaseProject[];
}

export const SHOWCASE_CATEGORIES: { id: ShowcaseCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "applications", label: "Applications" },
  { id: "developer-tools", label: "Developer Tools" },
  { id: "libraries", label: "Libraries" },
  { id: "cli-utilities", label: "CLI Utilities" },
  { id: "experiments", label: "Experiments" },
];

export const SHOWCASE_REPO_URL = "https://github.com/ecocee/kode-showcase";
export const SHOWCASE_RAW_BASE =
  "https://raw.githubusercontent.com/ecocee/kode-showcase/main";

function normalizeProject(project: ShowcaseProject): ShowcaseProject {
  const screenshotUrl = project.screenshotUrl?.startsWith("/images/")
    ? `${SHOWCASE_RAW_BASE}${project.screenshotUrl}`
    : project.screenshotUrl;
  return { ...project, screenshotUrl };
}

export function getApprovedShowcaseProjects(): ShowcaseProject[] {
  const raw = showcaseData as ShowcaseFeed;
  if (!Array.isArray(raw.projects)) return [];
  return raw.projects.map(normalizeProject);
}

export async function fetchApprovedShowcaseProjects(): Promise<ShowcaseProject[]> {
  try {
    const res = await fetch(`${SHOWCASE_RAW_BASE}/projects.json`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return getApprovedShowcaseProjects();
    const raw = (await res.json()) as ShowcaseFeed;
    if (!Array.isArray(raw.projects)) return getApprovedShowcaseProjects();
    return raw.projects.map(normalizeProject);
  } catch {
    return getApprovedShowcaseProjects();
  }
}

export function filterShowcaseProjects(
  projects: ShowcaseProject[],
  category: ShowcaseCategory,
  query: string
): ShowcaseProject[] {
  const q = query.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesCategory = category === "all" || project.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      project.name.toLowerCase().includes(q) ||
      project.description.toLowerCase().includes(q) ||
      project.contributor.name.toLowerCase().includes(q) ||
      project.contributor.githubUsername.toLowerCase().includes(q) ||
      project.kodeVersion.toLowerCase().includes(q) ||
      project.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  });
}


import { DOC_TOPICS_PART_1 } from "./docs-data-part1";
import { DOC_TOPICS_PART_2 } from "./docs-data-part2";
import type { DocTopic } from "./docs-types";

export * from "./docs-types";

export const ALL_DOC_TOPICS: DocTopic[] = [...DOC_TOPICS_PART_1, ...DOC_TOPICS_PART_2];

export function getTopicBySlug(slug: string): DocTopic | undefined {
  return ALL_DOC_TOPICS.find((topic) => topic.slug === slug);
}

export function getAdjacentTopics(slug: string): {
  prev: DocTopic | null;
  next: DocTopic | null;
} {
  const idx = ALL_DOC_TOPICS.findIndex((t) => t.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ALL_DOC_TOPICS[idx - 1] : null,
    next: idx < ALL_DOC_TOPICS.length - 1 ? ALL_DOC_TOPICS[idx + 1] : null,
  };
}


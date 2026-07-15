// 数据加载与索引构建（一次性，模块级缓存）
import { useMemo } from "react";
import { topics, dependencies, clusters, manifest, COUNTS } from "@/data/taxonomy";
import { buildIndex, pickEntryTopics, type TaxonomyIndex } from "@/lib/graph";
import type { Topic } from "@/types/taxonomy";

let cachedIndex: TaxonomyIndex | null = null;
let cachedEntries: Topic[] | null = null;

export function useTaxonomyData() {
  return useMemo(() => {
    if (!cachedIndex) {
      cachedIndex = buildIndex(topics, dependencies);
    }
    if (!cachedEntries) {
      cachedEntries = pickEntryTopics(topics, 12);
    }
    return {
      index: cachedIndex,
      topics,
      dependencies,
      clusters,
      manifest,
      counts: COUNTS,
      entryTopics: cachedEntries,
    };
  }, []);
}

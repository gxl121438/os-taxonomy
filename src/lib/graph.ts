// 图算法工具：构建索引、提取聚焦子图

import type { Dependency, Topic } from "@/types/taxonomy";

export interface TaxonomyIndex {
  topicById: Map<string, Topic>;
  prereqsOf: Map<string, Dependency[]>; // topicId -> 其前置依赖
  unlocksOf: Map<string, Dependency[]>; // topicId -> 依赖它的下游
  topicsBySubject: Map<string, Topic[]>;
  allTopics: Topic[];
  allDeps: Dependency[];
}

export function buildIndex(topics: Topic[], deps: Dependency[]): TaxonomyIndex {
  const topicById = new Map<string, Topic>();
  for (const t of topics) topicById.set(t.id, t);

  const prereqsOf = new Map<string, Dependency[]>();
  const unlocksOf = new Map<string, Dependency[]>();

  for (const d of deps) {
    // topicId 依赖 prerequisiteId
    push(prereqsOf, d.topicId, d);
    push(unlocksOf, d.prerequisiteId, d);
  }

  const topicsBySubject = new Map<string, Topic[]>();
  for (const t of topics) push(topicsBySubject, t.subject, t);

  return { topicById, prereqsOf, unlocksOf, topicsBySubject, allTopics: topics, allDeps: deps };
}

function push<K>(m: Map<K, unknown[]>, k: K, v: unknown) {
  const arr = m.get(k);
  if (arr) arr.push(v);
  else m.set(k, [v]);
}

export interface SubgraphResult {
  nodes: { id: string; topic: Topic; depth: number }[];
  links: { source: string; target: string; strength: "hard" | "soft"; reason: string }[];
}

// 提取以 centerId 为中心、上下游各 maxDepth 跳的子图
export function extractSubgraph(
  index: TaxonomyIndex,
  centerId: string,
  maxDepth: number,
  maxNodes = 200,
): SubgraphResult {
  const { prereqsOf, unlocksOf, topicById } = index;

  const depthMap = new Map<string, number>(); // id -> depth（负=上游，0=中心，正=下游）
  depthMap.set(centerId, 0);

  // 上游 BFS（前置）
  let frontier = [centerId];
  for (let d = 1; d <= maxDepth; d++) {
    const next: string[] = [];
    for (const id of frontier) {
      const ps = prereqsOf.get(id) ?? [];
      for (const dep of ps) {
        if (!depthMap.has(dep.prerequisiteId)) {
          depthMap.set(dep.prerequisiteId, -d);
          next.push(dep.prerequisiteId);
        }
      }
    }
    frontier = next;
    if (depthMap.size > maxNodes) break;
  }

  // 下游 BFS（解锁）
  frontier = [centerId];
  for (let d = 1; d <= maxDepth; d++) {
    const next: string[] = [];
    for (const id of frontier) {
      const us = unlocksOf.get(id) ?? [];
      for (const dep of us) {
        if (!depthMap.has(dep.topicId)) {
          depthMap.set(dep.topicId, d);
          next.push(dep.topicId);
        }
      }
    }
    frontier = next;
    if (depthMap.size > maxNodes) break;
  }

  // 如果超出上限，按 |depth| 升序保留（保留近邻）
  let ids = [...depthMap.keys()];
  if (ids.length > maxNodes) {
    ids.sort((a, b) => Math.abs(depthMap.get(a)!) - Math.abs(depthMap.get(b)!));
    ids = ids.slice(0, maxNodes);
  }
  const idSet = new Set(ids);

  const nodes: SubgraphResult["nodes"] = [];
  for (const id of ids) {
    const t = topicById.get(id);
    if (t) nodes.push({ id, topic: t, depth: depthMap.get(id)! });
  }

  const links: SubgraphResult["links"] = [];
  for (const id of ids) {
    const ps = prereqsOf.get(id) ?? [];
    for (const dep of ps) {
      if (idSet.has(dep.prerequisiteId)) {
        // 边方向：prerequisite -> topic（前置指向后续，符合"解锁"流向）
        links.push({
          source: dep.prerequisiteId,
          target: dep.topicId,
          strength: dep.strength,
          reason: dep.reason,
        });
      }
    }
  }

  return { nodes, links };
}

// 按中心度排序，挑选若干"有意思"的入口主题（覆盖多个学科）
export function pickEntryTopics(topics: Topic[], count = 12): Topic[] {
  const bySubject = new Map<string, Topic[]>();
  for (const t of topics) {
    const arr = bySubject.get(t.subject) ?? [];
    arr.push(t);
    bySubject.set(t.subject, arr);
  }
  // 每个学科取中心度最高 + 主题数适中的
  const result: Topic[] = [];
  for (const [, arr] of bySubject) {
    arr.sort((a, b) => b.centrality - a.centrality);
    // 跳过最大基础主题，取第 2-4 个，避免根节点
    const picks = arr.slice(1, 4);
    result.push(...picks);
  }
  result.sort((a, b) => b.centrality - a.centrality);
  return result.slice(0, count);
}

// 模糊搜索主题
export function searchTopics(
  index: TaxonomyIndex,
  query: string,
  subject?: string,
  limit = 30,
): Topic[] {
  const q = query.trim().toLowerCase();
  const all = subject ? index.topicsBySubject.get(subject) ?? [] : index.allTopics;
  if (!q) {
    return [...all].sort((a, b) => b.centrality - a.centrality).slice(0, limit);
  }
  const matched = all.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.domain.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q),
  );
  matched.sort((a, b) => b.centrality - a.centrality);
  return matched.slice(0, limit);
}

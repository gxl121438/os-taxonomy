// Marble Skill Taxonomy 数据类型定义

export type TopicType =
  | "CONCEPTUAL"
  | "PROCEDURAL"
  | "REPRESENTATIONAL"
  | "LANGUAGE"
  | "META";

export interface Topic {
  id: string; // mt_xxx
  type: TopicType;
  subject: string;
  domain: string;
  name: string;
  description: string;
  ageRangeStart: number;
  ageRangeEnd: number;
  centrality: number; // 0-1，节点中心度
  evidence: string[];
  assessmentPrompt: string;
  standards: string[];
}

export interface Dependency {
  topicId: string; // 依赖方
  prerequisiteId: string; // 前置
  strength: "hard" | "soft";
  reason: string;
}

export interface Cluster {
  subject: string;
  domain: string;
  ageRangeStart: number;
  summary: string;
}

export interface TopicsFile {
  version: string;
  topicCount: number;
  topics: Topic[];
}

export interface DependenciesFile {
  version: string;
  note: string;
  edgeCount: number;
  dependencies: Dependency[];
}

export interface ClustersFile {
  version: string;
  clusterCount: number;
  clusters: Cluster[];
}

// D3 图谱节点与边
export interface GraphNode {
  id: string;
  topic: Topic;
  depth: number; // 距离聚焦中心的跳数，负数=上游前置，0=中心，正数=下游解锁
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  strength: "hard" | "soft";
  reason: string;
}

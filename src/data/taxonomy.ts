// 静态加载 Marble Skill Taxonomy JSON 数据
import topicsFile from "../../data/topics.json";
import depsFile from "../../data/dependencies.json";
import clustersFile from "../../data/clusters.json";
import manifestFile from "../../data/manifest.json";
import type {
  TopicsFile,
  DependenciesFile,
  ClustersFile,
  Topic,
  Dependency,
  Cluster,
} from "@/types/taxonomy";

export const topics: Topic[] = (topicsFile as TopicsFile).topics;
export const dependencies: Dependency[] = (depsFile as DependenciesFile).dependencies;
export const clusters: Cluster[] = (clustersFile as ClustersFile).clusters;
export const manifest = manifestFile as {
  dataset: string;
  taxonomyVersion: string;
  generatedAt: string;
  counts: {
    topics: number;
    topicsBySubject: Record<string, number>;
    dependencies: number;
    curricula: number;
    curriculumStandards: number;
    topicStandardLinks: number;
    clusters: number;
  };
};

export const COUNTS = {
  topics: topics.length,
  dependencies: dependencies.length,
  clusters: clusters.length,
  subjects: Object.keys(manifest.counts.topicsBySubject).length,
};

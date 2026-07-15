// 学科颜色与显示元数据

export interface SubjectMeta {
  key: string;
  label: string;
  labelZh: string;
  color: string;
  glow: string; // rgba 用于发光
}

// 与 tailwind.config.js 中 subject 颜色保持一致
export const SUBJECTS: SubjectMeta[] = [
  { key: "Science", label: "Science", labelZh: "科学", color: "#5eead4", glow: "rgba(94,234,212,0.6)" },
  { key: "Mathematics", label: "Mathematics", labelZh: "数学", color: "#a78bfa", glow: "rgba(167,139,250,0.6)" },
  { key: "English", label: "English", labelZh: "英语", color: "#fbbf24", glow: "rgba(251,191,36,0.6)" },
  { key: "History", label: "History", labelZh: "历史", color: "#fb923c", glow: "rgba(251,146,60,0.6)" },
  { key: "Personal & Social Development", label: "Personal & Social", labelZh: "个人与社会", color: "#f472b6", glow: "rgba(244,114,182,0.6)" },
  { key: "Life Skills", label: "Life Skills", labelZh: "生活技能", color: "#84cc16", glow: "rgba(132,204,22,0.6)" },
  { key: "Computing", label: "Computing", labelZh: "计算", color: "#60a5fa", glow: "rgba(96,165,250,0.6)" },
  { key: "Learning to Learn", label: "Learning to Learn", labelZh: "学会学习", color: "#c084fc", glow: "rgba(192,132,252,0.6)" },
];

const SUBJECT_MAP: Record<string, SubjectMeta> = Object.fromEntries(
  SUBJECTS.map((s) => [s.key, s]),
);

export function subjectMeta(subject: string): SubjectMeta {
  return (
    SUBJECT_MAP[subject] ?? {
      key: subject,
      label: subject,
      labelZh: subject,
      color: "#9a9078",
      glow: "rgba(154,144,120,0.5)",
    }
  );
}

export function subjectColor(subject: string): string {
  return subjectMeta(subject).color;
}

export const TOPIC_TYPE_LABELS: Record<string, string> = {
  CONCEPTUAL: "概念性",
  PROCEDURAL: "程序性",
  REPRESENTATIONAL: "表征性",
  LANGUAGE: "语言性",
  META: "元认知",
};

export const TOPIC_TYPE_LABELS_EN: Record<string, string> = {
  CONCEPTUAL: "Conceptual",
  PROCEDURAL: "Procedural",
  REPRESENTATIONAL: "Representational",
  LANGUAGE: "Language",
  META: "Meta",
};

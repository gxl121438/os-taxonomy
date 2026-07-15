import { useMemo } from "react";
import {
  X,
  GitBranch,
  Unlock,
  ArrowUpRight,
  ArrowDownRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Tag,
  Calendar,
} from "lucide-react";
import { useTaxonomyData } from "@/hooks/useTaxonomyData";
import { useExplorerStore } from "@/store/explorerStore";
import {
  subjectColor,
  subjectMeta,
  TOPIC_TYPE_LABELS,
  TOPIC_TYPE_LABELS_EN,
} from "@/lib/subjects";
import type { Dependency } from "@/types/taxonomy";

export default function TopicDetailPanel() {
  const { index } = useTaxonomyData();
  const { detailId, setDetail, setFocus } = useExplorerStore();

  const topic = detailId ? index.topicById.get(detailId) ?? null : null;

  const prereqs = useMemo<Dependency[]>(() => {
    if (!detailId) return [];
    return index.prereqsOf.get(detailId) ?? [];
  }, [detailId, index]);

  const unlocks = useMemo<Dependency[]>(() => {
    if (!detailId) return [];
    return index.unlocksOf.get(detailId) ?? [];
  }, [detailId, index]);

  if (!topic) {
    return (
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto text-center text-ink-400 font-serif">
          点击图谱中任意节点，查看主题详情。
        </div>
      </section>
    );
  }

  const meta = subjectMeta(topic.subject);
  const color = subjectColor(topic.subject);

  return (
    <section className="relative py-16 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="h-px w-8" style={{ background: color }} />
          <span className="font-mono text-xs tracking-[0.3em] uppercase" style={{ color }}>
            主题详情 · Topic Detail
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 主信息卡 */}
          <div className="lg:col-span-2 rounded-lg border border-ink-400/20 bg-space-900/50 p-6 md:p-8 relative overflow-hidden">
            {/* 背景学科色光晕 */}
            <div
              className="absolute -top-20 -right-20 w-60 h-60 rounded-full opacity-20 blur-3xl"
              style={{ background: color }}
            />

            <div className="relative">
              {/* 学科 + 领域 */}
              <div className="flex items-center gap-2 text-xs font-mono mb-3">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: color, boxShadow: `0 0 8px ${meta.glow}` }}
                />
                <span style={{ color }}>{meta.labelZh}</span>
                <span className="text-ink-400">/</span>
                <span className="text-ink-300">{topic.domain}</span>
              </div>

              {/* 标题 */}
              <h3 className="font-display text-3xl md:text-4xl text-ink-50 leading-tight mb-4">
                {topic.name}
              </h3>

              {/* 徽章 */}
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <Badge icon={<Tag size={11} />} color={color}>
                  {TOPIC_TYPE_LABELS[topic.type] ?? topic.type}
                  <span className="opacity-50 ml-1">· {TOPIC_TYPE_LABELS_EN[topic.type]}</span>
                </Badge>
                <Badge icon={<Calendar size={11} />}>
                  年龄 {topic.ageRangeStart}–{topic.ageRangeEnd}
                </Badge>
                <Badge>
                  中心度 {topic.centrality.toFixed(3)}
                </Badge>
              </div>

              {/* 描述 */}
              <div className="mb-7">
                <SectionLabel icon={<BookOpen size={12} />}>描述</SectionLabel>
                <p className="font-serif text-ink-100 leading-relaxed text-[15px]">
                  {topic.description}
                </p>
              </div>

              {/* 掌握证据 */}
              {topic.evidence.length > 0 && (
                <div className="mb-7">
                  <SectionLabel icon={<CheckCircle2 size={12} />}>
                    掌握证据 · Mastery Evidence
                  </SectionLabel>
                  <ul className="space-y-2">
                    {topic.evidence.map((e, i) => (
                      <li key={i} className="flex gap-2.5 font-serif text-[14px] text-ink-200">
                        <span
                          className="flex-shrink-0 mt-1.5 w-1 h-1 rounded-full"
                          style={{ background: color }}
                        />
                        <span>{e}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 评估提示 */}
              {topic.assessmentPrompt && (
                <div>
                  <SectionLabel icon={<HelpCircle size={12} />}>
                    评估提示 · Assessment Prompt
                  </SectionLabel>
                  <div
                    className="rounded border-l-2 p-4 bg-space-950/40"
                    style={{ borderColor: color }}
                  >
                    <p className="font-serif text-[14px] text-ink-100 italic leading-relaxed">
                      {topic.assessmentPrompt}
                    </p>
                    <p className="mt-2 text-[10px] font-mono text-ink-400">
                      {"{{name}}"} = 孩子姓名占位符
                    </p>
                  </div>
                </div>
              )}

              {/* 关联标准 */}
              {topic.standards.length > 0 && (
                <div className="mt-7">
                  <SectionLabel>关联课程标准 · Standards</SectionLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {topic.standards.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-space-950/60 border border-ink-400/20 text-ink-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 依赖关系侧栏 */}
          <div className="space-y-4">
            {/* 前置依赖 */}
            <div className="rounded-lg border border-ink-400/20 bg-space-900/50 p-5">
              <div className="flex items-center gap-2 mb-3">
                <ArrowUpRight size={14} className="text-azure" />
                <span className="text-sm font-display text-ink-100">
                  前置依赖
                </span>
                <span className="ml-auto text-xs font-mono text-ink-400">
                  {prereqs.length}
                </span>
              </div>
              {prereqs.length === 0 ? (
                <p className="text-xs text-ink-400 font-serif">这是该路径的起点，无前置。</p>
              ) : (
                <ul className="space-y-2">
                  {prereqs.map((d, i) => {
                    const t = index.topicById.get(d.prerequisiteId);
                    if (!t) return null;
                    return (
                      <DependencyItem
                        key={i}
                        dep={d}
                        topic={t}
                        direction="prereq"
                        onClick={() => setFocus(d.prerequisiteId)}
                      />
                    );
                  })}
                </ul>
              )}
            </div>

            {/* 解锁后续 */}
            <div className="rounded-lg border border-ink-400/20 bg-space-900/50 p-5">
              <div className="flex items-center gap-2 mb-3">
                <ArrowDownRight size={14} className="text-gold" />
                <span className="text-sm font-display text-ink-100">解锁后续</span>
                <span className="ml-auto text-xs font-mono text-ink-400">
                  {unlocks.length}
                </span>
              </div>
              {unlocks.length === 0 ? (
                <p className="text-xs text-ink-400 font-serif">这是该路径的终点，暂无后续。</p>
              ) : (
                <ul className="space-y-2">
                  {unlocks.slice(0, 20).map((d, i) => {
                    const t = index.topicById.get(d.topicId);
                    if (!t) return null;
                    return (
                      <DependencyItem
                        key={i}
                        dep={d}
                        topic={t}
                        direction="unlock"
                        onClick={() => setFocus(d.topicId)}
                      />
                    );
                  })}
                  {unlocks.length > 20 && (
                    <li className="text-[10px] font-mono text-ink-400 pt-1">
                      +{unlocks.length - 20} 更多…
                    </li>
                  )}
                </ul>
              )}
            </div>

            {/* 关闭按钮 */}
            <button
              onClick={() => setDetail(null)}
              className="btn-ghost w-full flex items-center justify-center gap-2 px-3 py-2 rounded border border-ink-400/30 text-xs font-mono text-ink-300"
            >
              <X size={12} />
              关闭详情
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function DependencyItem({
  dep,
  topic,
  direction,
  onClick,
}: {
  dep: Dependency;
  topic: { id: string; name: string; subject: string; domain: string };
  direction: "prereq" | "unlock";
  onClick: () => void;
}) {
  const color = subjectColor(topic.subject);
  const meta = subjectMeta(topic.subject);
  return (
    <li>
      <button
        onClick={onClick}
        className="w-full text-left group rounded p-2 hover:bg-space-800/60 transition-colors border border-transparent hover:border-ink-400/20"
      >
        <div className="flex items-center gap-2 mb-1">
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: color }}
          />
          <span className="text-sm font-serif text-ink-100 group-hover:text-ink-50 truncate">
            {topic.name}
          </span>
          <span
            className={`ml-auto flex-shrink-0 text-[9px] font-mono px-1.5 py-0.5 rounded ${
              dep.strength === "hard"
                ? "bg-azure/15 text-azure"
                : "bg-ink-400/15 text-ink-300"
            }`}
          >
            {dep.strength}
          </span>
        </div>
        <div className="ml-3.5 text-[10px] font-mono text-ink-400 truncate">
          {meta.labelZh} · {topic.domain}
        </div>
        {dep.reason && (
          <div className="mt-1 ml-3.5 text-[11px] font-serif text-ink-300 italic leading-snug">
            {dep.reason}
          </div>
        )}
      </button>
    </li>
  );
}

function SectionLabel({
  children,
  icon,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5 mb-2.5 text-xs font-mono uppercase tracking-wider text-ink-400">
      {icon}
      {children}
    </div>
  );
}

function Badge({
  children,
  icon,
  color,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  color?: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono border"
      style={{
        borderColor: color ? `${color}55` : "rgba(154,144,120,0.25)",
        color: color ?? "#c9c0ad",
        background: color ? `${color}11` : "transparent",
      }}
    >
      {icon}
      {children}
    </span>
  );
}

// 占位导入以避免某些 lint 误报
void GitBranch;
void Unlock;

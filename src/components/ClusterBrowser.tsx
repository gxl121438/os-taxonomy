import { useMemo, useState } from "react";
import { Layers3, BookMarked } from "lucide-react";
import { useTaxonomyData } from "@/hooks/useTaxonomyData";
import { SUBJECTS, subjectColor, subjectMeta } from "@/lib/subjects";
import type { Cluster } from "@/types/taxonomy";

export default function ClusterBrowser() {
  const { clusters } = useTaxonomyData();
  const [activeSubject, setActiveSubject] = useState<string | null>(null);

  // 按学科分组
  const grouped = useMemo(() => {
    const m = new Map<string, Cluster[]>();
    for (const c of clusters) {
      const arr = m.get(c.subject) ?? [];
      arr.push(c);
      m.set(c.subject, arr);
    }
    // 每组按年龄升序
    for (const [, arr] of m) arr.sort((a, b) => a.ageRangeStart - b.ageRangeStart);
    return m;
  }, [clusters]);

  const subjects = SUBJECTS.filter((s) => grouped.has(s.key));
  const visibleSubjects = activeSubject
    ? subjects.filter((s) => s.key === activeSubject)
    : subjects;

  return (
    <section id="clusters" className="relative py-24 md:py-32 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* 标题 */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-azure/60" />
              <span className="font-mono text-xs tracking-[0.3em] uppercase text-azure/80">
                03 · Domain Clusters
              </span>
            </div>
            <h2 className="font-display font-light text-4xl md:text-5xl text-ink-50 leading-tight">
              183 段<span className="italic text-gold">家长语言</span>的领域概览
            </h2>
          </div>
          <p className="max-w-md text-ink-300 font-serif">
            每个 (学科 · 领域 · 年龄段) 组合都有一段通俗易懂的概要——
            告诉家长"你的孩子正在学什么、为什么重要"。
          </p>
        </div>

        {/* 学科筛选 */}
        <div className="mb-8 flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-ink-400 font-mono mr-1">筛选:</span>
          <button
            onClick={() => setActiveSubject(null)}
            className={`px-2.5 py-1 rounded-full text-xs font-mono transition-all border ${
              activeSubject === null
                ? "bg-space-700 border-ink-200 text-ink-50"
                : "bg-transparent border-ink-400/25 text-ink-300 hover:text-ink-100"
            }`}
          >
            全部 ({clusters.length})
          </button>
          {subjects.map((s) => {
            const count = grouped.get(s.key)?.length ?? 0;
            return (
              <button
                key={s.key}
                onClick={() => setActiveSubject(activeSubject === s.key ? null : s.key)}
                className={`px-2.5 py-1 rounded-full text-xs font-mono transition-all border ${
                  activeSubject === s.key
                    ? "bg-space-700 border-ink-200 text-ink-50"
                    : "bg-transparent border-ink-400/25 text-ink-300 hover:text-ink-100"
                }`}
              >
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
                  style={{ background: s.color }}
                />
                {s.labelZh} ({count})
              </button>
            );
          })}
        </div>

        {/* 分组渲染 */}
        <div className="space-y-12">
          {visibleSubjects.map((s) => {
            const list = grouped.get(s.key) ?? [];
            return (
              <div key={s.key}>
                {/* 学科标题 */}
                <div className="flex items-center gap-3 mb-5 pb-3 border-b border-ink-400/15">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{
                      background: s.color,
                      boxShadow: `0 0 12px ${s.glow}`,
                    }}
                  />
                  <h3 className="font-display text-2xl text-ink-50">
                    {s.labelZh}
                  </h3>
                  <span className="text-xs font-mono text-ink-400 uppercase tracking-wider">
                    {s.label}
                  </span>
                  <span className="ml-auto text-xs font-mono text-ink-400">
                    {list.length} 个聚类
                  </span>
                </div>

                {/* 卡片网格 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((c, i) => (
                    <ClusterCard key={`${c.subject}-${c.domain}-${c.ageRangeStart}-${i}`} cluster={c} color={s.color} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ClusterCard({ cluster, color }: { cluster: Cluster; color: string }) {
  return (
    <div
      className="group relative rounded-lg border border-ink-400/15 bg-space-900/40 p-4 transition-all hover:bg-space-800/50 hover:border-ink-400/35"
      style={{ borderTopColor: `${color}55`, borderTopWidth: 2 }}
    >
      {/* 顶部：领域 + 年龄 */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 min-w-0">
          <BookMarked size={12} className="flex-shrink-0" style={{ color }} />
          <span className="text-sm font-display text-ink-100 truncate">
            {cluster.domain}
          </span>
        </div>
        <span
          className="flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono"
          style={{ background: `${color}18`, color }}
        >
          {cluster.ageRangeStart}+
        </span>
      </div>

      {/* 摘要 */}
      <p className="text-[13px] font-serif text-ink-200 leading-relaxed line-clamp-4 group-hover:line-clamp-none">
        {cluster.summary}
      </p>
    </div>
  );
}

// 占位
void Layers3;
void subjectMeta;
void subjectColor;

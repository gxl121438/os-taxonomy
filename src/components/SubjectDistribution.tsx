import { useState } from "react";
import { manifest } from "@/data/taxonomy";
import { SUBJECTS, subjectMeta } from "@/lib/subjects";

const countsBySubject = manifest.counts.topicsBySubject;
const maxCount = Math.max(...Object.values(countsBySubject));

const rows = SUBJECTS.map((s) => ({
  ...s,
  count: countsBySubject[s.key] ?? 0,
})).sort((a, b) => b.count - a.count);

export default function SubjectDistribution() {
  const [hover, setHover] = useState<string | null>(null);

  return (
    <section className="relative py-24 md:py-32 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-azure/60" />
              <span className="font-mono text-xs tracking-[0.3em] uppercase text-azure/80">
                01 · Constellations
              </span>
            </div>
            <h2 className="font-display font-light text-4xl md:text-5xl text-ink-50 leading-tight">
              八个学科，<span className="italic text-gold">各成星系</span>
            </h2>
          </div>
          <p className="max-w-md text-ink-300 font-serif">
            每个学科拥有自己的色彩光谱。条形长度代表微主题数量——
            科学与数学构成了课程宇宙中两团最稠密的星云。
          </p>
        </div>

        <div className="space-y-3">
          {rows.map((row, i) => {
            const widthPct = (row.count / maxCount) * 100;
            const isHover = hover === row.key;
            return (
              <div
                key={row.key}
                className="group relative grid grid-cols-12 items-center gap-4 py-3 border-b border-ink-400/15 hover:border-ink-400/40 transition-colors cursor-default"
                onMouseEnter={() => setHover(row.key)}
                onMouseLeave={() => setHover(null)}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {/* 序号 */}
                <div className="col-span-1 font-mono text-xs text-ink-400 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </div>

                {/* 学科名 */}
                <div className="col-span-4 md:col-span-3">
                  <div className="font-display text-lg text-ink-50">{row.labelZh}</div>
                  <div className="font-mono text-[10px] text-ink-400 uppercase tracking-wider">
                    {row.label}
                  </div>
                </div>

                {/* 条形 */}
                <div className="col-span-5 md:col-span-6 relative h-8 flex items-center">
                  <div className="relative h-full w-full">
                    {/* 背景轨道 */}
                    <div className="absolute inset-y-0 left-0 right-0 flex items-center">
                      <div className="h-px w-full bg-ink-400/10" />
                    </div>
                    {/* 星座条 */}
                    <div
                      className="absolute inset-y-0 left-0 flex items-center transition-all duration-700 ease-out"
                      style={{ width: `${Math.max(widthPct, 2)}%` }}
                    >
                      <div
                        className="h-2 rounded-full transition-all duration-300"
                        style={{
                          width: "100%",
                          background: `linear-gradient(90deg, ${row.color}88, ${row.color})`,
                          boxShadow: isHover
                            ? `0 0 20px ${row.glow}`
                            : `0 0 8px ${row.glow}`,
                        }}
                      />
                      {/* 末端星点 */}
                      <div
                        className="absolute -right-1 w-2 h-2 rounded-full"
                        style={{
                          background: row.color,
                          boxShadow: `0 0 12px ${row.glow}`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* 计数 */}
                <div className="col-span-2 text-right">
                  <span
                    className="font-display text-2xl tabular-nums transition-colors"
                    style={{ color: isHover ? row.color : "#e6e0d4" }}
                  >
                    {row.count.toLocaleString()}
                  </span>
                  <span className="font-mono text-xs text-ink-400 ml-1">topics</span>
                </div>

                {/* hover 提示线 */}
                {isHover && (
                  <div
                    className="absolute -bottom-px left-0 right-0 h-px"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${row.color}, transparent)`,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* 图例说明 */}
        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-ink-400">
          <span>颜色 = 学科身份</span>
          <span className="text-ink-400/40">·</span>
          <span>长度 = 主题数量</span>
          <span className="text-ink-400/40">·</span>
          <span>末端星点 = 学科核心</span>
        </div>
      </div>
    </section>
  );
}

// 暴露给其他组件使用
export { subjectMeta };

import { useEffect, useRef, useState } from "react";
import { Sparkles, ArrowDown } from "lucide-react";
import { COUNTS } from "@/data/taxonomy";

// 数字滚动到目标值
function useCountUp(target: number, duration = 1400, start = false) {
  const [value, setValue] = useState(0);
  const rafRef = useRef<number | null>(null);
  useEffect(() => {
    if (!start) return;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration, start]);
  return value;
}

const STATS = [
  { value: COUNTS.topics, label: "微主题", labelEn: "Topics", suffix: "" },
  { value: COUNTS.dependencies, label: "前置依赖", labelEn: "Edges", suffix: "" },
  { value: COUNTS.subjects, label: "学科", labelEn: "Subjects", suffix: "" },
  { value: COUNTS.clusters, label: "领域聚类", labelEn: "Clusters", suffix: "" },
];

export default function Hero() {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <section id="overview" className="relative min-h-screen flex flex-col justify-center overflow-hidden">
      {/* 顶部导航 */}
      <nav className="absolute top-0 left-0 right-0 z-20 px-6 md:px-12 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-gold/40 flex items-center justify-center shadow-glow">
            <Sparkles size={14} className="text-gold" />
          </div>
          <span className="font-display text-lg tracking-wide text-ink-100">
            Marble <span className="text-gold">课程图谱</span>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-mono text-ink-300">
          <a href="#explorer" className="hover:text-azure transition-colors">Explorer</a>
          <a href="#clusters" className="hover:text-azure transition-colors">Clusters</a>
          <a
            href="https://withmarble.com/curriculum"
            target="_blank"
            rel="noreferrer"
            className="hover:text-azure transition-colors"
          >
            withmarble.com ↗
          </a>
        </div>
      </nav>

      <div className="relative z-10 px-6 md:px-12 max-w-7xl mx-auto w-full">
        {/* 副标题徽章 */}
        <div
          className="reveal flex items-center gap-3 mb-8"
          style={{ animationDelay: "0.1s" }}
        >
          <span className="h-px w-12 bg-gold/60" />
          <span className="font-mono text-xs tracking-[0.3em] uppercase text-gold/80">
            v1 · Connected Learning
          </span>
        </div>

        {/* 主标题 */}
        <h1
          className="reveal font-display font-light leading-[0.95] text-ink-50"
          style={{
            animationDelay: "0.25s",
            fontSize: "clamp(2.8rem, 8vw, 7rem)",
          }}
        >
          一张图，
          <br />
          <span className="italic text-gold">看见</span> 孩子要学的
          <br />
          <span className="font-normal">每一件事</span>
        </h1>

        {/* 描述 */}
        <p
          className="reveal mt-8 max-w-2xl text-ink-200 text-lg md:text-xl font-serif leading-relaxed"
          style={{ animationDelay: "0.45s" }}
        >
          Marble Skill Taxonomy 把 1,590 个可教学的微主题连成一张有向依赖图——
          每个点亮的概念背后，都是一条必须先掌握的路径。在这里探索"为什么按这个顺序学"。
        </p>

        {/* 统计数字 */}
        <div
          className="reveal mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10"
          style={{ animationDelay: "0.65s" }}
        >
          {STATS.map((s, i) => (
            <StatCell key={s.labelEn} stat={s} start={started} delay={i * 120} />
          ))}
        </div>

        {/* 向下提示 */}
        <div
          className="reveal mt-20 flex items-center gap-3 text-ink-300 font-mono text-xs tracking-widest"
          style={{ animationDelay: "0.9s" }}
        >
          <ArrowDown size={14} className="animate-bounce text-azure" />
          <span>SCROLL · 探索图谱</span>
        </div>
      </div>
    </section>
  );
}

function StatCell({
  stat,
  start,
  delay,
}: {
  stat: (typeof STATS)[number];
  start: boolean;
  delay: number;
}) {
  const v = useCountUp(stat.value, 1400, start);
  return (
    <div
      className="reveal border-l border-ink-400/30 pl-4 md:pl-6"
      style={{ animationDelay: `${0.65 + delay / 1000}s` }}
    >
      <div className="font-display text-4xl md:text-6xl text-ink-50 tabular-nums">
        {v.toLocaleString()}
      </div>
      <div className="mt-1 text-sm text-ink-200 font-serif">{stat.label}</div>
      <div className="text-xs text-ink-400 font-mono uppercase tracking-wider">
        {stat.labelEn}
      </div>
    </div>
  );
}

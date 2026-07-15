import { Sparkles } from "lucide-react";
import { manifest } from "@/data/taxonomy";

export default function Footer() {
  return (
    <footer className="relative py-16 px-6 md:px-12 border-t border-ink-400/15 mt-12">
      <div className="max-w-7xl mx-auto">
        <div className="hairline mb-10" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 品牌 */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-7 h-7 rounded-full border border-gold/40 flex items-center justify-center">
                <Sparkles size={12} className="text-gold" />
              </div>
              <span className="font-display text-base text-ink-100">
                Marble <span className="text-gold">课程图谱</span>
              </span>
            </div>
            <p className="text-xs font-serif text-ink-400 leading-relaxed max-w-xs">
              一个开源、图结构的小学/初等学习分类法。
              数据集 {manifest.taxonomyVersion}，生成于 {new Date(manifest.generatedAt).toLocaleDateString("zh-CN")}。
            </p>
          </div>

          {/* 数据统计 */}
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-ink-400 mb-3">
              数据规模 · Scale
            </div>
            <div className="grid grid-cols-2 gap-y-1.5 text-sm">
              <span className="text-ink-300 font-serif">微主题</span>
              <span className="text-ink-100 font-mono text-right">{manifest.counts.topics.toLocaleString()}</span>
              <span className="text-ink-300 font-serif">依赖边</span>
              <span className="text-ink-100 font-mono text-right">{manifest.counts.dependencies.toLocaleString()}</span>
              <span className="text-ink-300 font-serif">课程标准</span>
              <span className="text-ink-100 font-mono text-right">{manifest.counts.curriculumStandards.toLocaleString()}</span>
              <span className="text-ink-300 font-serif">领域聚类</span>
              <span className="text-ink-100 font-mono text-right">{manifest.counts.clusters.toLocaleString()}</span>
            </div>
          </div>

          {/* 许可与链接 */}
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-ink-400 mb-3">
              许可与来源 · License
            </div>
            <div className="space-y-1.5 text-xs font-serif text-ink-300">
              <div>
                <span className="text-gold">ODbL 1.0</span> · 数据库许可
              </div>
              <div>
                <span className="text-gold">CC BY-SA 4.0</span> · 文本内容许可
              </div>
              <div className="text-ink-400 pt-1">© Generative Spark, Inc. (Marble)</div>
              <a
                href="https://withmarble.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-azure hover:underline pt-1"
              >
                withmarble.com ↗
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-ink-400/10 flex flex-col md:flex-row items-center justify-between gap-3 text-[10px] font-mono text-ink-400">
          <span>Marble Skill Taxonomy {manifest.taxonomyVersion} · Interactive Visualization</span>
          <span>本页面为数据可视化演示，版权归 Marble 所有</span>
        </div>
      </div>
    </footer>
  );
}

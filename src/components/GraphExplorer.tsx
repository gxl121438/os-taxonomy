import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { Search, RotateCcw, Layers, Crosshair, ChevronRight } from "lucide-react";
import { useTaxonomyData } from "@/hooks/useTaxonomyData";
import { useExplorerStore } from "@/store/explorerStore";
import { extractSubgraph, searchTopics, type SubgraphResult } from "@/lib/graph";
import { subjectColor, subjectMeta, SUBJECTS, TOPIC_TYPE_LABELS } from "@/lib/subjects";
import type { Topic } from "@/types/taxonomy";

// 节点可视化数据
interface SimNode extends d3.SimulationNodeDatum {
  id: string;
  topic: Topic;
  depth: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}
interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  source: string | SimNode;
  target: string | SimNode;
  strength: "hard" | "soft";
  reason: string;
}

export default function GraphExplorer() {
  const { index, entryTopics } = useTaxonomyData();
  const { focusId, depth, selectedSubject, setFocus, setDepth, setSelectedSubject } =
    useExplorerStore();

  // 默认聚焦第一个入口主题
  useEffect(() => {
    if (!focusId && entryTopics.length > 0) {
      setFocus(entryTopics[0].id);
    }
  }, [entryTopics, focusId, setFocus]);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [nodeCount, setNodeCount] = useState(0);

  // 当前聚焦主题对象
  const focusTopic = useMemo(
    () => (focusId ? index.topicById.get(focusId) ?? null : null),
    [focusId, index],
  );

  // 提取子图
  const subgraph: SubgraphResult | null = useMemo(() => {
    if (!focusId) return null;
    // 学科筛选时，限制子图为该学科节点（保留中心）
    const sg = extractSubgraph(index, focusId, depth, 180);
    if (selectedSubject) {
      const allowed = new Set([focusId]);
      for (const n of sg.nodes) {
        if (n.topic.subject === selectedSubject) allowed.add(n.id);
      }
      sg.nodes = sg.nodes.filter((n) => allowed.has(n.id));
      sg.links = sg.links.filter(
        (l) => allowed.has(l.source) && allowed.has(l.target),
      );
    }
    return sg;
  }, [index, focusId, depth, selectedSubject]);

  // 搜索结果
  const searchResults = useMemo(
    () => searchTopics(index, query, selectedSubject ?? undefined, 8),
    [index, query, selectedSubject],
  );

  // D3 渲染
  useEffect(() => {
    if (!subgraph || !svgRef.current || !containerRef.current) return;
    setNodeCount(subgraph.nodes.length);

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    // 渐变定义（节点发光）
    const defs = svg.append("defs");
    SUBJECTS.forEach((s) => {
      const grad = defs
        .append("radialGradient")
        .attr("id", `grad-${cssEscape(s.key)}`)
        .attr("cx", "50%")
        .attr("cy", "50%")
        .attr("r", "50%");
      grad.append("stop").attr("offset", "0%").attr("stop-color", s.color).attr("stop-opacity", 1);
      grad.append("stop").attr("offset", "100%").attr("stop-color", s.color).attr("stop-opacity", 0.25);
    });

    // 容器 g（用于 zoom）
    const g = svg.append("g");

    // zoom
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on("zoom", (ev) => {
        g.attr("transform", ev.transform.toString());
      });
    svg.call(zoom);

    // 数据准备
    const nodes: SimNode[] = subgraph.nodes.map((n) => ({
      id: n.id,
      topic: n.topic,
      depth: n.depth,
    }));
    const links: SimLink[] = subgraph.links.map((l) => ({
      source: l.source,
      target: l.target,
      strength: l.strength,
      reason: l.reason,
    }));

    // 力学
    const sim = d3
      .forceSimulation<SimNode>(nodes)
      .force(
        "link",
        d3
          .forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance((l) => {
            const s = l.source as SimNode;
            const t = l.target as SimNode;
            // 中心节点边短一些
            return s.depth === 0 || t.depth === 0 ? 70 : 110;
          })
          .strength(0.5),
      )
      .force("charge", d3.forceManyBody().strength(-280))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force(
        "collide",
        d3.forceCollide<SimNode>().radius((d) => nodeRadius(d) + 6),
      )
      // 上游偏左、下游偏右
      .force("x", d3.forceX<SimNode>((d) => {
        if (d.depth < 0) return width * 0.28;
        if (d.depth > 0) return width * 0.72;
        return width / 2;
      }).strength(0.12))
      .force("y", d3.forceY(height / 2).strength(0.05));

    // 边
    const link = g
      .append("g")
      .attr("stroke-linecap", "round")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("class", "graph-link")
      .attr("stroke", (l) => (l.strength === "hard" ? "#6ea8fe" : "#9a9078"))
      .attr("stroke-opacity", 0.45)
      .attr("stroke-width", (l) => (l.strength === "hard" ? 1.4 : 1))
      .attr("stroke-dasharray", (l) => (l.strength === "soft" ? "3 4" : null));

    // 边箭头（流向：前置 -> 后续）
    const arrow = defs
      .append("marker")
      .attr("id", "arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 22)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto");
    arrow.append("path").attr("d", "M0,-4L6,0L0,4").attr("fill", "#6ea8fe66");
    link.attr("marker-end", "url(#arrow)");

    // 节点组
    const node = g
      .append("g")
      .selectAll<SVGGElement, SimNode>("g")
      .data(nodes)
      .join("g")
      .attr("class", "graph-node")
      .style("cursor", "pointer")
      .call(d3Drag(sim));

    // 发光外圈
    node
      .append("circle")
      .attr("r", (d) => nodeRadius(d) + 6)
      .attr("fill", (d) => `url(#grad-${cssEscape(d.topic.subject)})`)
      .attr("opacity", (d) => (d.depth === 0 ? 0.55 : 0.18));

    // 节点核心
    node
      .append("circle")
      .attr("r", (d) => nodeRadius(d))
      .attr("fill", (d) => subjectColor(d.topic.subject))
      .attr("stroke", (d) => (d.depth === 0 ? "#e8b974" : "#070b18"))
      .attr("stroke-width", (d) => (d.depth === 0 ? 2.5 : 1.5));

    // 中心节点标识环
    node
      .filter((d) => d.depth === 0)
      .append("circle")
      .attr("r", (d) => nodeRadius(d) + 10)
      .attr("fill", "none")
      .attr("stroke", "#e8b974")
      .attr("stroke-width", 1)
      .attr("stroke-dasharray", "2 3")
      .attr("opacity", 0.7);

    // 节点标签（仅中心 + 较大节点显示）
    node
      .append("text")
      .text((d) => d.topic.name)
      .attr("x", (d) => nodeRadius(d) + 8)
      .attr("y", 4)
      .attr("font-family", "Spectral, serif")
      .attr("font-size", (d) => (d.depth === 0 ? 14 : 11))
      .attr("font-weight", (d) => (d.depth === 0 ? 600 : 400))
      .attr("fill", (d) => (d.depth === 0 ? "#f4f1ea" : "#c9c0ad"))
      .attr("opacity", (d) => (d.depth === 0 ? 1 : 0.85))
      .style("pointer-events", "none");

    // hover tooltip
    node
      .on("mouseenter", function (event, d) {
        d3.select(this).select("circle:nth-child(2)").attr("stroke-width", 3);
        showTooltip(event, d);
      })
      .on("mousemove", (event, d) => showTooltip(event, d))
      .on("mouseleave", function () {
        d3.select(this).select("circle:nth-child(2)").attr("stroke-width", (d: SimNode) =>
          d.depth === 0 ? 2.5 : 1.5,
        );
        hideTooltip();
      })
      .on("click", (event, d) => {
        event.stopPropagation();
        setFocus(d.id);
      });

    // 力学 tick
    sim.on("tick", () => {
      link
        .attr("x1", (l) => (l.source as SimNode).x!)
        .attr("y1", (l) => (l.source as SimNode).y!)
        .attr("x2", (l) => (l.target as SimNode).x!)
        .attr("y2", (l) => (l.target as SimNode).y!);
      node.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    // 预热：跑若干 tick 让布局稳定，再放开 alpha
    for (let i = 0; i < 120; i++) sim.tick();
    sim.alpha(0.8).restart();

    // 点击空白处缩放至适中
    svg.on("dblclick.zoom", null);

    return () => {
      sim.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subgraph]);

  // tooltip
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  function showTooltip(event: MouseEvent | { clientX: number; clientY: number }, d: SimNode) {
    const el = tooltipRef.current;
    if (!el) return;
    const meta = subjectMeta(d.topic.subject);
    el.innerHTML = `
      <div style="font-family:'Fraunces',serif;font-size:14px;color:#f4f1ea;font-weight:500">${escapeHtml(d.topic.name)}</div>
      <div style="margin-top:4px;display:flex;gap:8px;align-items:center;font-family:'JetBrains Mono',monospace;font-size:10px">
        <span style="color:${meta.color}">● ${meta.labelZh}</span>
        <span style="color:#9a9078">${TOPIC_TYPE_LABELS[d.topic.type] ?? d.topic.type}</span>
        <span style="color:#9a9078">年龄 ${d.topic.ageRangeStart}-${d.topic.ageRangeEnd}</span>
      </div>
      <div style="margin-top:4px;color:#c9c0ad;font-family:'Spectral',serif;font-size:11px;max-width:260px;line-height:1.4">
        ${escapeHtml(truncate(d.topic.description, 120))}
      </div>
    `;
    el.style.display = "block";
    el.style.left = `${event.clientX + 14}px`;
    el.style.top = `${event.clientY + 14}px`;
  }
  function hideTooltip() {
    if (tooltipRef.current) tooltipRef.current.style.display = "none";
  }

  return (
    <section id="explorer" className="relative py-24 md:py-32 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* 标题 */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-gold/60" />
              <span className="font-mono text-xs tracking-[0.3em] uppercase text-gold/80">
                02 · Graph Explorer
              </span>
            </div>
            <h2 className="font-display font-light text-4xl md:text-5xl text-ink-50 leading-tight">
              追踪一条<span className="italic text-azure">学习路径</span>
            </h2>
          </div>
          <p className="max-w-md text-ink-300 font-serif">
            选中任意微主题，<span className="text-azure">左侧</span>是它依赖的前置知识，
            <span className="text-gold">右侧</span>是它解锁的后续能力。点击节点即可重新聚焦。
          </p>
        </div>

        {/* 控制栏 */}
        <div className="mb-4 flex flex-wrap items-center gap-3 p-3 rounded-lg border border-ink-400/20 bg-space-900/60 backdrop-blur">
          {/* 搜索 */}
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              onBlur={() => setTimeout(() => setShowResults(false), 150)}
              placeholder="搜索主题、领域、描述…"
              className="w-full pl-9 pr-3 py-2 bg-space-950/70 border border-ink-400/20 rounded text-sm text-ink-100 placeholder:text-ink-400 focus:outline-none focus:border-azure/60 font-serif"
            />
            {showResults && query && (
              <div className="absolute z-30 mt-1 w-full bg-space-900 border border-ink-400/30 rounded shadow-xl max-h-72 overflow-auto">
                {searchResults.length === 0 ? (
                  <div className="px-3 py-3 text-sm text-ink-400 font-serif">无匹配主题</div>
                ) : (
                  searchResults.map((t) => (
                    <button
                      key={t.id}
                      onMouseDown={() => {
                        setFocus(t.id);
                        setQuery("");
                        setShowResults(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-space-700/60 border-b border-ink-400/10 last:border-0"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: subjectColor(t.subject) }}
                        />
                        <span className="text-sm text-ink-100 font-serif truncate">
                          {t.name}
                        </span>
                      </div>
                      <div className="ml-3.5 text-[10px] text-ink-400 font-mono truncate">
                        {subjectMeta(t.subject).labelZh} · {t.domain}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* 学科筛选 */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-ink-400 font-mono mr-1">学科:</span>
            <FilterChip
              active={selectedSubject === null}
              onClick={() => setSelectedSubject(null)}
              label="全部"
            />
            {SUBJECTS.map((s) => (
              <FilterChip
                key={s.key}
                active={selectedSubject === s.key}
                onClick={() =>
                  setSelectedSubject(selectedSubject === s.key ? null : s.key)
                }
                label={s.labelZh}
                color={s.color}
              />
            ))}
          </div>

          {/* 深度 */}
          <div className="flex items-center gap-2 px-2">
            <Layers size={14} className="text-ink-400" />
            <span className="text-xs text-ink-400 font-mono">深度</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((d) => (
                <button
                  key={d}
                  onClick={() => setDepth(d)}
                  className={`w-7 h-7 rounded text-xs font-mono transition-all ${
                    depth === d
                      ? "bg-gold text-space-950"
                      : "bg-space-800 text-ink-300 hover:text-ink-100"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* 重置 */}
          <button
            onClick={() => {
              if (entryTopics[0]) setFocus(entryTopics[0].id);
              setSelectedSubject(null);
              setDepth(2);
              setQuery("");
            }}
            className="btn-ghost flex items-center gap-1.5 px-3 py-1.5 rounded border border-ink-400/30 text-xs font-mono text-ink-200"
          >
            <RotateCcw size={12} />
            重置
          </button>
        </div>

        {/* 图谱 + 详情 主体 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* 图谱画布 */}
          <div className="lg:col-span-2 relative">
            <div
              ref={containerRef}
              className="relative h-[560px] md:h-[640px] rounded-lg border border-ink-400/20 bg-space-950/50 overflow-hidden"
            >
              <svg ref={svgRef} className="w-full h-full" />
              {/* 浮层信息 */}
              <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded bg-space-950/80 border border-ink-400/20 backdrop-blur">
                <Crosshair size={12} className="text-gold" />
                <span className="text-xs font-mono text-ink-300">
                  {nodeCount} 节点 · 深度 {depth}
                </span>
              </div>
              {/* 当前聚焦主题标识 */}
              {focusTopic && (
                <div className="absolute bottom-3 left-3 right-3 px-4 py-3 rounded bg-space-950/80 border border-ink-400/20 backdrop-blur">
                  <div className="flex items-center gap-2 text-xs font-mono text-ink-400 mb-1">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        background: subjectColor(focusTopic.subject),
                        boxShadow: `0 0 6px ${subjectMeta(focusTopic.subject).glow}`,
                      }}
                    />
                    {subjectMeta(focusTopic.subject).labelZh} · {focusTopic.domain}
                  </div>
                  <div className="font-display text-lg text-ink-50 truncate">
                    {focusTopic.name}
                  </div>
                  <div className="text-[10px] font-mono text-ink-400 mt-0.5">
                    点击任意节点切换聚焦
                  </div>
                </div>
              )}
              {/* 操作提示 */}
              <div className="absolute top-3 right-3 flex items-center gap-3 text-[10px] font-mono text-ink-400">
                <span>滚轮缩放</span>
                <span>·</span>
                <span>拖拽节点</span>
              </div>
            </div>

            {/* 图例 */}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-ink-400 px-1">
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-px bg-azure" /> hard 依赖
              </span>
              <span className="flex items-center gap-1.5">
                <svg width="16" height="2">
                  <line
                    x1="0"
                    y1="1"
                    x2="16"
                    y2="1"
                    stroke="#9a9078"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                </svg>
                soft 依赖
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-gold" /> 聚焦中心
              </span>
              <span className="flex items-center gap-1.5">
                <ChevronRight size={12} className="text-azure" /> 前置 → 后续
              </span>
            </div>
          </div>

          {/* 入口主题快选 */}
          <div className="rounded-lg border border-ink-400/20 bg-space-900/40 p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-px w-6 bg-gold/60" />
              <span className="text-xs font-mono tracking-widest text-gold/80 uppercase">
                推荐入口
              </span>
            </div>
            <div className="space-y-1.5 max-h-[640px] overflow-auto pr-1">
              {entryTopics.map((t) => {
                const meta = subjectMeta(t.subject);
                const active = focusId === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setFocus(t.id)}
                    className={`w-full text-left px-3 py-2 rounded border transition-all ${
                      active
                        ? "border-gold/60 bg-space-800"
                        : "border-transparent hover:border-ink-400/30 hover:bg-space-800/50"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{
                          background: meta.color,
                          boxShadow: active ? `0 0 8px ${meta.glow}` : "none",
                        }}
                      />
                      <span
                        className={`text-sm font-serif truncate ${
                          active ? "text-ink-50" : "text-ink-200"
                        }`}
                      >
                        {t.name}
                      </span>
                    </div>
                    <div className="ml-3.5 text-[10px] font-mono text-ink-400 truncate">
                      {meta.labelZh} · {t.domain}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* tooltip */}
      <div
        ref={tooltipRef}
        className="fixed z-50 hidden pointer-events-none px-3 py-2 rounded bg-space-950/95 border border-ink-400/30 backdrop-blur shadow-xl"
        style={{ maxWidth: 280 }}
      />
    </section>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  color,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full text-xs font-mono transition-all border ${
        active
          ? "bg-space-700 border-ink-200 text-ink-50"
          : "bg-transparent border-ink-400/25 text-ink-300 hover:text-ink-100"
      }`}
    >
      {color && (
        <span
          className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
          style={{ background: color }}
        />
      )}
      {label}
    </button>
  );
}

// 节点半径：基于 centrality + 是否中心
function nodeRadius(d: SimNode): number {
  const base = d.depth === 0 ? 11 : 5;
  const centralityBoost = Math.sqrt(d.topic.centrality) * 6;
  return base + centralityBoost;
}

// D3 拖拽
function d3Drag(sim: d3.Simulation<SimNode, undefined>) {
  return d3
    .drag<SVGGElement, SimNode>()
    .on("start", (event, d) => {
      if (!event.active) sim.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    })
    .on("drag", (event, d) => {
      d.fx = event.x;
      d.fy = event.y;
    })
    .on("end", (event, d) => {
      if (!event.active) sim.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    });
}

function cssEscape(s: string): string {
  return s.replace(/[^a-zA-Z0-9-]/g, "");
}
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n) + "…" : s;
}

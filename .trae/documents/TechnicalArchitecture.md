## 1. 架构设计

纯前端单页应用，无后端。数据通过 Vite 静态 JSON import 在构建时打包。

```mermaid
flowchart TB
    subgraph "前端层 Frontend"
        "React 18 页面" --> "状态管理 Zustand"
        "React 18 页面" --> "D3.js 力导向图"
        "React 18 页面" --> "Tailwind 样式"
    end
    subgraph "数据层 Data"
        "topics.json" --> "Vite JSON Import"
        "dependencies.json" --> "Vite JSON Import"
        "clusters.json" --> "Vite JSON Import"
        "curriculum-standards.json" --> "Vite JSON Import"
    end
    "Vite JSON Import" --> "React 18 页面"
```

## 2. 技术栈

- **前端**：React@18 + TypeScript + Vite
- **样式**：Tailwind CSS@3
- **状态管理**：Zustand
- **图谱可视化**：D3.js@7（力导向图 simulation + zoom）
- **图标**：lucide-react
- **字体**：Google Fonts（Fraunces / Spectral / JetBrains Mono）
- **初始化工具**：vite-init（react-ts 模板）
- **后端**：无
- **数据库**：无（静态 JSON）

## 3. 路由定义

单页应用，无路由切换，通过纵向滚动 + 区块锚点组织内容。

| 锚点 | 用途 |
|------|------|
| `#overview` | Hero 概览与学科分布 |
| `#explorer` | 学习图谱探索器 |
| `#clusters` | 领域聚类浏览 |

## 4. 数据模型

### 4.1 数据结构（来自源 JSON）
```typescript
interface Topic {
  id: string;                // mt_xxx
  type: 'CONCEPTUAL' | 'PROCEDURAL' | 'REPRESENTATIONAL' | 'LANGUAGE' | 'META';
  subject: string;           // 学科
  domain: string;            // 领域
  name: string;
  description: string;
  ageRangeStart: number;
  ageRangeEnd: number;
  centrality: number;        // 0-1，节点中心度
  evidence: string[];
  assessmentPrompt: string;
  standards: string[];
}

interface Dependency {
  topicId: string;           // 依赖方
  prerequisiteId: string;    // 前置
  strength: 'hard' | 'soft';
  reason: string;
}

interface Cluster {
  subject: string;
  domain: string;
  ageRangeStart: number;
  summary: string;
}
```

### 4.2 派生索引（运行时构建）
```typescript
// 按 id 索引主题
const topicById: Map<string, Topic>;
// 某主题的直接前置（prerequisiteId 列表）
const prereqsOf: Map<string, Dependency[]>;
// 某主题直接解锁的后续（topicId 列表）
const unlocksOf: Map<string, Dependency[]>;
// 按学科分组
const topicsBySubject: Map<string, Topic[]>;
```

### 4.3 聚焦子图提取算法
给定中心主题 `centerId` 与深度 `k`：
1. 从 `centerId` 出发，沿 `prereqsOf` 向上游 BFS 至 `k` 跳，收集前置节点
2. 从 `centerId` 出发，沿 `unlocksOf` 向下游 BFS 至 `k` 跳，收集解锁节点
3. 合并节点集，提取相关依赖边，送入 D3 force simulation 渲染

## 5. 性能策略

- **不渲染全图**：1590 节点 + 3221 边直接渲染会卡顿，默认聚焦单主题邻域（通常 20-80 节点）
- **静态 import**：数据在构建时打包，避免运行时 fetch
- **force simulation 预热**：聚焦切换时先迭代固定步数再渲染，避免节点乱飞
- **节点上限**：聚焦子图节点数 > 200 时自动收窄深度

## 6. 项目结构

```
src/
├── components/
│   ├── Hero.tsx              # 概览区
│   ├── SubjectDistribution.tsx
│   ├── GraphExplorer.tsx     # D3 图谱
│   ├── TopicDetailPanel.tsx
│   ├── ClusterBrowser.tsx
│   └── ui/                   # 通用组件
├── hooks/
│   ├── useTaxonomyData.ts    # 数据加载与索引构建
│   └── useFocusSubgraph.ts   # 聚焦子图提取
├── store/
│   └── explorerStore.ts      # Zustand 状态
├── lib/
│   ├── subjects.ts           # 学科颜色映射
│   └── graph.ts              # 图算法工具
├── types/
│   └── taxonomy.ts
├── App.tsx
└── main.tsx
```

## 7. 学科颜色编码

| 学科 | 颜色 | 含义 |
|------|------|------|
| Science | `#5eead4` 青绿 | 科学 |
| Mathematics | `#a78bfa` 紫罗兰 | 数学 |
| English | `#fbbf24` 琥珀金 | 英语 |
| History | `#fb923c` 赤陶 | 历史 |
| Personal & Social Development | `#f472b6` 玫瑰 | 个人与社会 |
| Life Skills | `#84cc16` 草绿 | 生活技能 |
| Computing | `#60a5fa` 天蓝 | 计算 |
| Learning to Learn | `#c084fc` 淡紫 | 学会学习 |

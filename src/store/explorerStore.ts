// 探索器全局状态：聚焦主题、深度、学科筛选
import { create } from "zustand";

interface ExplorerState {
  focusId: string | null; // 当前聚焦主题 id
  depth: number; // 上下游跳数
  selectedSubject: string | null; // 学科筛选（null = 全部）
  detailId: string | null; // 详情面板显示的主题
  setFocus: (id: string | null) => void;
  setDepth: (d: number) => void;
  setSelectedSubject: (s: string | null) => void;
  setDetail: (id: string | null) => void;
}

export const useExplorerStore = create<ExplorerState>((set) => ({
  focusId: null,
  depth: 2,
  selectedSubject: null,
  detailId: null,
  setFocus: (id) => set({ focusId: id, detailId: id }),
  setDepth: (d) => set({ depth: d }),
  setSelectedSubject: (s) => set({ selectedSubject: s }),
  setDetail: (id) => set({ detailId: id }),
}));

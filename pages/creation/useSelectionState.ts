import { observable, action } from "mobx-miniprogram";

export type SymbolCategory = "瓷纹" | "岩画" | "书法" | "纹样";

export interface SymbolItem {
  id: string;
  name: string;
  category: SymbolCategory;
  cover: string;
  favorite?: boolean;
}

export interface StylePreset {
  id: string;
  name: string;
  description: string;
}

export interface HistoryEntry {
  id: string;
  symbols: SymbolItem[];
  style: StylePreset;
  strength: number;
  imageUrl?: string;
  createdAt: number;
}

interface SelectionState {
  selectedSymbols: SymbolItem[];
  selectedStyle: StylePreset;
  styleStrength: number;
  history: HistoryEntry[];
}

const defaultStyles: StylePreset[] = [
  { id: "ghibli", name: "吉卜力", description: "柔和色彩+手绘质感" },
  { id: "realistic", name: "写实", description: "高细节+真实光影" },
  { id: "ink", name: "水墨", description: "东方水墨质感" }
];

export function useSelectionState(initialStyleId: string = "ghibli") {
  const initialStyle =
    defaultStyles.find((style) => style.id === initialStyleId) ||
    defaultStyles[0];

  const state = observable<SelectionState>({
    selectedSymbols: [],
    selectedStyle: initialStyle,
    styleStrength: 0.6,
    history: []
  });

  const actions = {
    toggleSymbol: action((symbol: SymbolItem) => {
      const exists = state.selectedSymbols.find((item) => item.id === symbol.id);
      if (exists) {
        state.selectedSymbols = state.selectedSymbols.filter(
          (item) => item.id !== symbol.id
        );
      } else {
        state.selectedSymbols = [...state.selectedSymbols, symbol];
      }
    }),
    setStyle: action((styleId: string) => {
      const target = defaultStyles.find((style) => style.id === styleId);
      if (target) {
        state.selectedStyle = target;
      }
    }),
    setStrength: action((value: number) => {
      const clamped = Math.min(1, Math.max(0, value));
      state.styleStrength = clamped;
    }),
    addHistory: action((entry: HistoryEntry) => {
      state.history = [entry, ...state.history].slice(0, 20);
    }),
    clearHistory: action(() => {
      state.history = [];
    })
  };

  return {
    state,
    actions,
    presets: defaultStyles
  };
}

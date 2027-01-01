import { create } from "zustand";

interface State {
  target: string;
  setTarget: (t: string) => void;
  tick: number;
  refresh: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
}

export const useStore = create<State>((set) => ({
  target: "ai_ml_engineer",
  setTarget: (target) => set({ target }),
  tick: 0,
  refresh: () => set((s) => ({ tick: s.tick + 1 })),
  searchOpen: false,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  assistantOpen: false,
  setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
}));

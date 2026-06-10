// src/store/uiStore.ts
import { create } from "zustand";

interface UIStore {
  omniboxOpen: boolean;
  sidebarCollapsed: boolean;
  toasts: Toast[];

  openOmnibox: () => void;
  closeOmnibox: () => void;
  toggleSidebar: () => void;
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "error" | "warning";
}

let toastIdCounter = 0;

export const useUIStore = create<UIStore>((set) => ({
  omniboxOpen: false,
  sidebarCollapsed: false,
  toasts: [],

  openOmnibox: () => set({ omniboxOpen: true }),
  closeOmnibox: () => set({ omniboxOpen: false }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  addToast: (toast) => {
    const id = String(++toastIdCounter);
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

// src/store/agentStore.ts
import { create } from "zustand";
import type { AgentEvent } from "@/lib/db/schema";

interface AgentStore {
  events: AgentEvent[];
  isConnected: boolean;
  unreadCount: number;

  setEvents: (events: AgentEvent[]) => void;
  appendEvent: (event: AgentEvent) => void;
  setConnected: (v: boolean) => void;
  clearUnread: () => void;
}

export const useAgentStore = create<AgentStore>((set) => ({
  events: [],
  isConnected: false,
  unreadCount: 0,

  setEvents: (events) =>
    set((state) => ({
      events,
      unreadCount: state.unreadCount + Math.max(0, events.length - state.events.length),
    })),

  appendEvent: (event) =>
    set((state) => ({
      events: [event, ...state.events].slice(0, 50),
      unreadCount: state.unreadCount + 1,
    })),

  setConnected: (v) => set({ isConnected: v }),
  clearUnread: () => set({ unreadCount: 0 }),
}));

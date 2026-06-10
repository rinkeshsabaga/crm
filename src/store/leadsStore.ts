// src/store/leadsStore.ts
import { create } from "zustand";
import type { Lead, DealStage, Priority } from "@/lib/db/schema";

interface LeadFilters {
  priority?: Priority;
  stage?: DealStage;
  search?: string;
}

interface LeadsStore {
  leads: Lead[];
  selectedLead: Lead | null;
  filters: LeadFilters;
  isLoading: boolean;

  setLeads: (leads: Lead[]) => void;
  setSelectedLead: (lead: Lead | null) => void;
  updateLead: (id: string, data: Partial<Lead>) => void;
  setFilter: (filters: Partial<LeadFilters>) => void;
  clearFilters: () => void;
  setLoading: (v: boolean) => void;

  // Optimistic update + rollback
  optimisticUpdate: (id: string, data: Partial<Lead>, rollback: Lead) => void;
}

export const useLeadsStore = create<LeadsStore>((set, get) => ({
  leads: [],
  selectedLead: null,
  filters: {},
  isLoading: false,

  setLeads: (leads) => set({ leads }),
  setSelectedLead: (lead) => set({ selectedLead: lead }),
  setLoading: (v) => set({ isLoading: v }),

  updateLead: (id, data) =>
    set((state) => ({
      leads: state.leads.map((l) => (l.id === id ? { ...l, ...data } : l)),
      selectedLead:
        state.selectedLead?.id === id
          ? { ...state.selectedLead, ...data }
          : state.selectedLead,
    })),

  setFilter: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  clearFilters: () => set({ filters: {} }),

  optimisticUpdate: (id, data, rollback) => {
    get().updateLead(id, data);
    // Return rollback function for callers
    return () => get().updateLead(id, rollback);
  },
}));

// Selector: filtered + searched leads
export function useFilteredLeads() {
  return useLeadsStore((state) => {
    let leads = state.leads;
    const { priority, stage, search } = state.filters;

    if (priority) leads = leads.filter((l) => l.priority === priority);
    if (stage) leads = leads.filter((l) => l.stage === stage);
    if (search) {
      const s = search.toLowerCase();
      leads = leads.filter((l) =>
        `${l.first_name} ${l.last_name} ${l.company} ${l.email}`.toLowerCase().includes(s)
      );
    }

    return leads;
  });
}

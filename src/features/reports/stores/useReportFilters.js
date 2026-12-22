import { create } from "zustand";

export const ALL = "all";
export const EMPTY_FILTERS = {
  range: "7",
  workspace: ALL,
  country: ALL,
  document: ALL,
  workflow: ALL,
  status: ALL,
  service: ALL,
  risk: ALL,
};

// Report filters (PR-328), shared by every report page so switching reports keeps them.
export const useReportFilters = create((set) => ({
  filters: EMPTY_FILTERS,
  setFilter: (patch) => set((state) => ({ filters: { ...state.filters, ...patch } })),
  reset: () => set({ filters: EMPTY_FILTERS }),
}));

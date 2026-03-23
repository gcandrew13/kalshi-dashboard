import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SportCategory } from "@/lib/kalshi-types";

export type OrderStatusFilter = "all" | "open" | "filled" | "canceled";
export type DateRangePreset = "today" | "7d" | "30d" | "90d" | "all";
export type ViewMode = "flat" | "grouped";

interface FilterState {
  // Position filters
  positionSports: SportCategory[];
  positionSearchQuery: string;
  showSettledPositions: boolean;
  positionViewMode: ViewMode;

  // Order filters
  orderStatus: OrderStatusFilter;
  orderSearchQuery: string;

  // Fill filters
  fillDateRange: DateRangePreset;
  fillSearchQuery: string;
  showSettledFills: boolean;

  // Actions
  setPositionSports: (sports: SportCategory[]) => void;
  togglePositionSport: (sport: SportCategory) => void;
  setPositionSearchQuery: (query: string) => void;
  setShowSettledPositions: (show: boolean) => void;
  setPositionViewMode: (mode: ViewMode) => void;
  setOrderStatus: (status: OrderStatusFilter) => void;
  setOrderSearchQuery: (query: string) => void;
  setFillDateRange: (range: DateRangePreset) => void;
  setFillSearchQuery: (query: string) => void;
  setShowSettledFills: (show: boolean) => void;
  resetFilters: () => void;
}

const defaultFilters = {
  positionSports: [] as SportCategory[],
  positionSearchQuery: "",
  showSettledPositions: false,
  positionViewMode: "flat" as ViewMode,
  orderStatus: "open" as OrderStatusFilter,
  orderSearchQuery: "",
  fillDateRange: "7d" as DateRangePreset,
  fillSearchQuery: "",
  showSettledFills: false,
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      ...defaultFilters,

      setPositionSports: (sports) => set({ positionSports: sports }),

      togglePositionSport: (sport) =>
        set((state) => {
          const idx = state.positionSports.indexOf(sport);
          if (idx >= 0) {
            return {
              positionSports: state.positionSports.filter((s) => s !== sport),
            };
          }
          return { positionSports: [...state.positionSports, sport] };
        }),

      setPositionSearchQuery: (query) => set({ positionSearchQuery: query }),

      setShowSettledPositions: (show) => set({ showSettledPositions: show }),

      setPositionViewMode: (mode) => set({ positionViewMode: mode }),

      setOrderStatus: (status) => set({ orderStatus: status }),

      setOrderSearchQuery: (query) => set({ orderSearchQuery: query }),

      setFillDateRange: (range) => set({ fillDateRange: range }),

      setFillSearchQuery: (query) => set({ fillSearchQuery: query }),

      setShowSettledFills: (show) => set({ showSettledFills: show }),

      resetFilters: () => set(defaultFilters),
    }),
    {
      name: "kalshi-dashboard-filters",
      partialize: (state) => ({
        showSettledPositions: state.showSettledPositions,
        positionViewMode: state.positionViewMode,
        orderStatus: state.orderStatus,
        fillDateRange: state.fillDateRange,
        showSettledFills: state.showSettledFills,
      }),
    }
  )
);

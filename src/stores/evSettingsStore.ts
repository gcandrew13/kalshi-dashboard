import { create } from "zustand";
import { persist } from "zustand/middleware";
import { EVSettings, DEFAULT_EV_SETTINGS } from "@/lib/propprofessor-types";

interface EVSettingsState extends EVSettings {
  // Actions
  setEnabledLeagues: (leagues: string[]) => void;
  toggleLeague: (league: string) => void;
  setMinEV: (minEV: number) => void;
  setMaxEV: (maxEV: number) => void;
  setMinOdds: (minOdds: number) => void;
  setMaxOdds: (maxOdds: number) => void;
  setEnabledMarketTypes: (types: string[]) => void;
  toggleMarketType: (type: string) => void;
  setRefreshInterval: (seconds: number) => void;
  resetToDefaults: () => void;
  setAll: (settings: Partial<EVSettings>) => void;
}

export const useEVSettingsStore = create<EVSettingsState>()(
  persist(
    (set, get) => ({
      // Initial state from defaults
      ...DEFAULT_EV_SETTINGS,

      // Actions
      setEnabledLeagues: (leagues) => set({ enabledLeagues: leagues }),

      toggleLeague: (league) =>
        set((state) => {
          const isEnabled = state.enabledLeagues.includes(league);
          return {
            enabledLeagues: isEnabled
              ? state.enabledLeagues.filter((l) => l !== league)
              : [...state.enabledLeagues, league],
          };
        }),

      setMinEV: (minEV) => set({ minEV }),

      setMaxEV: (maxEV) => set({ maxEV }),

      setMinOdds: (minOdds) => set({ minOdds }),

      setMaxOdds: (maxOdds) => set({ maxOdds }),

      setEnabledMarketTypes: (types) => set({ enabledMarketTypes: types }),

      toggleMarketType: (type) =>
        set((state) => {
          const isEnabled = state.enabledMarketTypes.includes(type);
          return {
            enabledMarketTypes: isEnabled
              ? state.enabledMarketTypes.filter((t) => t !== type)
              : [...state.enabledMarketTypes, type],
          };
        }),

      setRefreshInterval: (seconds) => set({ refreshIntervalSeconds: seconds }),

      resetToDefaults: () => set(DEFAULT_EV_SETTINGS),

      setAll: (settings) => set(settings),
    }),
    {
      name: "kalshi-ev-settings",
      // Only persist the settings, not the actions
      partialize: (state) => ({
        enabledLeagues: state.enabledLeagues,
        minEV: state.minEV,
        maxEV: state.maxEV,
        minOdds: state.minOdds,
        maxOdds: state.maxOdds,
        enabledMarketTypes: state.enabledMarketTypes,
        refreshIntervalSeconds: state.refreshIntervalSeconds,
      }),
    }
  )
);

// Selector for getting current settings as EVSettings object
export const useEVSettings = (): EVSettings => {
  const state = useEVSettingsStore();
  return {
    enabledLeagues: state.enabledLeagues,
    minEV: state.minEV,
    maxEV: state.maxEV,
    minOdds: state.minOdds,
    maxOdds: state.maxOdds,
    enabledMarketTypes: state.enabledMarketTypes,
    refreshIntervalSeconds: state.refreshIntervalSeconds,
  };
};

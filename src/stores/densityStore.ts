import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DensityLevel = "comfortable" | "compact" | "dense";

interface DensityState {
  density: DensityLevel;
  setDensity: (density: DensityLevel) => void;
}

export const useDensityStore = create<DensityState>()(
  persist(
    (set) => ({
      density: "compact",
      setDensity: (density) => set({ density }),
    }),
    {
      name: "kalshi-dashboard-density",
    }
  )
);

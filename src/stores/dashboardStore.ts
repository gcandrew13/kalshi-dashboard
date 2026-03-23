import { create } from "zustand";
import { Position, Order } from "@/lib/kalshi-types";

interface DashboardState {
  // Connection state
  wsConnected: boolean;
  lastUpdate: number | null;

  // Selected items for detail views
  selectedPosition: Position | null;
  selectedOrder: Order | null;

  // Actions
  setWsConnected: (connected: boolean) => void;
  setLastUpdate: (timestamp: number) => void;
  setSelectedPosition: (position: Position | null) => void;
  setSelectedOrder: (order: Order | null) => void;
}

export const useDashboardStore = create<DashboardState>()((set) => ({
  // Initial state
  wsConnected: false,
  lastUpdate: null,
  selectedPosition: null,
  selectedOrder: null,

  // Actions
  setWsConnected: (connected) => set({ wsConnected: connected }),

  setLastUpdate: (timestamp) => set({ lastUpdate: timestamp }),

  setSelectedPosition: (position) => set({ selectedPosition: position }),

  setSelectedOrder: (order) => set({ selectedOrder: order }),
}));

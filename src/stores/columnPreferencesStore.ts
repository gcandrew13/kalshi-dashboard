import { create } from "zustand";
import { persist } from "zustand/middleware";

// =============================================================================
// Fills Column Configuration
// =============================================================================

export type FillsColumnId =
  | "account_id"
  | "created_time"
  | "ticker"
  | "side"
  | "action"
  | "price"
  | "current_price"
  | "count"
  | "notional"
  | "unrealized_pnl"
  | "fees"
  | "is_taker"
  | "market_status"
  | "order_id"
  | "yes_bid"
  | "yes_ask"
  | "volume_24h";

export type ColumnCategory = "Core" | "Pricing" | "Market" | "Meta";

export interface FillsColumnConfig {
  id: FillsColumnId;
  label: string;
  category: ColumnCategory;
  defaultVisible: boolean;
  width?: number;
}

export const FILLS_COLUMNS: FillsColumnConfig[] = [
  // Core columns
  { id: "account_id", label: "Account", category: "Core", defaultVisible: true, width: 40 },
  { id: "created_time", label: "Time", category: "Core", defaultVisible: true, width: 130 },
  { id: "ticker", label: "Market", category: "Core", defaultVisible: true },
  { id: "side", label: "Side", category: "Core", defaultVisible: true, width: 70 },
  { id: "action", label: "Action", category: "Core", defaultVisible: true, width: 70 },

  // Pricing columns
  { id: "price", label: "Fill Price", category: "Pricing", defaultVisible: true, width: 80 },
  { id: "current_price", label: "Current", category: "Pricing", defaultVisible: true, width: 80 },
  { id: "count", label: "Qty", category: "Pricing", defaultVisible: true, width: 70 },
  { id: "notional", label: "Notional", category: "Pricing", defaultVisible: true, width: 100 },
  { id: "unrealized_pnl", label: "Unrealized P&L", category: "Pricing", defaultVisible: true, width: 110 },
  { id: "fees", label: "Fees", category: "Pricing", defaultVisible: true, width: 70 },

  // Market columns
  { id: "market_status", label: "Status", category: "Market", defaultVisible: true, width: 90 },
  { id: "yes_bid", label: "Yes Bid", category: "Market", defaultVisible: false, width: 80 },
  { id: "yes_ask", label: "Yes Ask", category: "Market", defaultVisible: false, width: 80 },
  { id: "volume_24h", label: "24h Volume", category: "Market", defaultVisible: false, width: 100 },

  // Meta columns
  { id: "is_taker", label: "Type", category: "Meta", defaultVisible: true, width: 70 },
  { id: "order_id", label: "Order ID", category: "Meta", defaultVisible: false, width: 120 },
];

// =============================================================================
// Store
// =============================================================================

interface ColumnPreferencesState {
  // Visible columns for fills table
  fillsVisibleColumns: FillsColumnId[];

  // Actions
  setFillsVisibleColumns: (columns: FillsColumnId[]) => void;
  toggleFillsColumn: (columnId: FillsColumnId) => void;
  resetFillsColumns: () => void;
  isColumnVisible: (columnId: FillsColumnId) => boolean;
}

const defaultFillsColumns = FILLS_COLUMNS
  .filter((col) => col.defaultVisible)
  .map((col) => col.id);

export const useColumnPreferencesStore = create<ColumnPreferencesState>()(
  persist(
    (set, get) => ({
      fillsVisibleColumns: defaultFillsColumns,

      setFillsVisibleColumns: (columns) =>
        set({ fillsVisibleColumns: columns }),

      toggleFillsColumn: (columnId) =>
        set((state) => {
          const idx = state.fillsVisibleColumns.indexOf(columnId);
          if (idx >= 0) {
            return {
              fillsVisibleColumns: state.fillsVisibleColumns.filter(
                (id) => id !== columnId
              ),
            };
          }
          return {
            fillsVisibleColumns: [...state.fillsVisibleColumns, columnId],
          };
        }),

      resetFillsColumns: () =>
        set({ fillsVisibleColumns: defaultFillsColumns }),

      isColumnVisible: (columnId) =>
        get().fillsVisibleColumns.includes(columnId),
    }),
    {
      name: "kalshi-dashboard-column-preferences",
    }
  )
);

// Helper to get columns grouped by category
export function getColumnsGroupedByCategory(): Record<ColumnCategory, FillsColumnConfig[]> {
  const grouped: Record<ColumnCategory, FillsColumnConfig[]> = {
    Core: [],
    Pricing: [],
    Market: [],
    Meta: [],
  };

  FILLS_COLUMNS.forEach((col) => {
    grouped[col.category].push(col);
  });

  return grouped;
}

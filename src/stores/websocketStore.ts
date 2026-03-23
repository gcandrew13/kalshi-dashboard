import { create } from "zustand";

type WebSocketStatus = "disconnected" | "connecting" | "connected" | "error";

/**
 * Cached price data for a single ticker.
 * Prices are cached in memory from WebSocket ticker updates.
 * TTL is 60 seconds - prices older than this are considered stale.
 */
export interface PriceData {
  ticker: string;
  yes_bid: number;
  yes_ask: number;
  no_bid: number;
  no_ask: number;
  last_price: number;
  updated_at: number;
}

const PRICE_TTL_MS = 60000; // 60 seconds

interface WebSocketState {
  status: WebSocketStatus;
  socket: WebSocket | null;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
  subscribedChannels: Set<string>;
  priceCache: Map<string, PriceData>;

  // Actions
  setStatus: (status: WebSocketStatus) => void;
  setSocket: (socket: WebSocket | null) => void;
  incrementReconnectAttempts: () => void;
  resetReconnectAttempts: () => void;
  addSubscription: (channel: string) => void;
  removeSubscription: (channel: string) => void;
  clearSubscriptions: () => void;

  // Price cache actions
  updatePrice: (ticker: string, data: Partial<PriceData>) => void;
  getPrice: (ticker: string) => PriceData | undefined;
  getPrices: (tickers: string[]) => Map<string, PriceData>;
  clearPriceCache: () => void;
}

export const useWebSocketStore = create<WebSocketState>()((set, get) => ({
  status: "disconnected",
  socket: null,
  reconnectAttempts: 0,
  maxReconnectAttempts: 5,
  subscribedChannels: new Set(),
  priceCache: new Map(),

  setStatus: (status) => set({ status }),

  setSocket: (socket) => set({ socket }),

  incrementReconnectAttempts: () =>
    set((state) => ({ reconnectAttempts: state.reconnectAttempts + 1 })),

  resetReconnectAttempts: () => set({ reconnectAttempts: 0 }),

  addSubscription: (channel) =>
    set((state) => {
      const newChannels = new Set(state.subscribedChannels);
      newChannels.add(channel);
      return { subscribedChannels: newChannels };
    }),

  removeSubscription: (channel) =>
    set((state) => {
      const newChannels = new Set(state.subscribedChannels);
      newChannels.delete(channel);
      return { subscribedChannels: newChannels };
    }),

  clearSubscriptions: () => set({ subscribedChannels: new Set() }),

  // Update price in cache from WebSocket ticker message
  updatePrice: (ticker, data) =>
    set((state) => {
      const newCache = new Map(state.priceCache);
      const existing = newCache.get(ticker);

      newCache.set(ticker, {
        ticker,
        yes_bid: data.yes_bid ?? existing?.yes_bid ?? 0,
        yes_ask: data.yes_ask ?? existing?.yes_ask ?? 0,
        no_bid: data.no_bid ?? existing?.no_bid ?? 0,
        no_ask: data.no_ask ?? existing?.no_ask ?? 0,
        last_price: data.last_price ?? existing?.last_price ?? 0,
        updated_at: Date.now(),
      });

      return { priceCache: newCache };
    }),

  // Get price from cache if still fresh
  getPrice: (ticker) => {
    const price = get().priceCache.get(ticker);
    if (price && Date.now() - price.updated_at < PRICE_TTL_MS) {
      return price;
    }
    return undefined;
  },

  // Get multiple prices from cache (only fresh ones)
  getPrices: (tickers) => {
    const now = Date.now();
    const result = new Map<string, PriceData>();
    const cache = get().priceCache;

    for (const ticker of tickers) {
      const price = cache.get(ticker);
      if (price && now - price.updated_at < PRICE_TTL_MS) {
        result.set(ticker, price);
      }
    }

    return result;
  },

  clearPriceCache: () => set({ priceCache: new Map() }),
}));

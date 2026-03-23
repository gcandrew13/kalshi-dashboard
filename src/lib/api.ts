/**
 * Kalshi Dashboard API Client
 * Communicates with the FastAPI proxy backend
 * Supports multi-account operations via account_id parameter
 */

import {
  BalanceResponse,
  PositionsResponse,
  OrdersResponse,
  FillsResponse,
  EventsResponse,
  MarketsResponse,
  AnalyticsResponse,
  AnalyticsSnapshotsResponse,
  AccountsResponse,
  Market,
  Order,
} from "./kalshi-types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: object;
  params?: Record<string, string | number | boolean | undefined>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, params } = options;

  let url = `${API_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.set(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.detail || error.error || `Request failed: ${response.status}`);
  }

  return response.json();
}

// =============================================================================
// API Client
// =============================================================================

export const api = {
  isConfigured: () => Boolean(API_URL),

  health: () =>
    request<{ status: string; kalshi: string; timestamp: string }>("/api/health"),

  // Account management endpoints
  accounts: {
    list: () => request<AccountsResponse>("/api/kalshi/accounts"),
  },

  // Portfolio endpoints (all support account_id for multi-account)
  portfolio: {
    balance: (params?: { account_id?: string }) =>
      request<BalanceResponse>("/api/kalshi/portfolio/balance", { params }),

    positions: (params?: { account_id?: string; cursor?: string; limit?: number }) =>
      request<PositionsResponse>("/api/kalshi/portfolio/positions", { params }),

    orders: (params?: {
      account_id?: string;
      status?: "open" | "filled" | "canceled" | "expired";
      ticker?: string;
      cursor?: string;
      limit?: number;
    }) => request<OrdersResponse>("/api/kalshi/portfolio/orders", { params }),

    fills: (params?: {
      account_id?: string;
      ticker?: string;
      cursor?: string;
      limit?: number;
      start_time?: string;
      end_time?: string;
    }) => request<FillsResponse>("/api/kalshi/portfolio/fills", { params }),

    fillsEnriched: (params?: {
      account_id?: string;
      ticker?: string;
      cursor?: string;
      limit?: number;
      start_time?: string;
      end_time?: string;
      active_only?: boolean;
    }) => request<FillsResponse>("/api/kalshi/portfolio/fills/enriched", { params }),

    cancelOrder: (orderId: string, params?: { account_id?: string }) =>
      request<{ order: Order }>(`/api/kalshi/portfolio/orders/${orderId}/cancel`, {
        method: "DELETE",
        params,
      }),
  },

  // Market data endpoints
  markets: {
    events: (params?: { sport?: string; status?: string; cursor?: string }) =>
      request<EventsResponse>("/api/kalshi/events", { params }),

    get: (ticker: string) => request<{ market: Market }>(`/api/kalshi/markets/${ticker}`),

    list: (params?: {
      event_ticker?: string;
      series_ticker?: string;
      status?: string;
      cursor?: string;
    }) => request<MarketsResponse>("/api/kalshi/markets", { params }),
  },

  // Analytics endpoints (support account_id for multi-account)
  analytics: {
    pnl: (params?: {
      account_id?: string;
      start_date?: string;
      end_date?: string;
      category?: string;
    }) => request<AnalyticsResponse>("/api/kalshi/analytics/pnl", { params }),

    snapshots: (params?: {
      account_id?: string;
      start_date?: string;
      end_date?: string;
    }) => request<AnalyticsSnapshotsResponse>("/api/kalshi/analytics/snapshots", { params }),
  },

  // WebSocket connection
  createWebSocket: () => {
    const wsUrl = API_URL.replace(/^http/, "ws") + "/api/kalshi/ws";
    return new WebSocket(wsUrl);
  },

  // Sync endpoints (backend to Supabase)
  sync: {
    status: () =>
      request<{ supabase_configured: boolean; sync_available: boolean }>(
        "/api/kalshi/sync/status"
      ),

    fills: (params?: { account_id?: string }) =>
      request<{ results: SyncResult[] }>("/api/kalshi/sync/fills", {
        method: "POST",
        params,
      }),

    positions: (params?: { account_id?: string }) =>
      request<{ results: SyncResult[] }>("/api/kalshi/sync/positions", {
        method: "POST",
        params,
      }),

    orders: (params?: { account_id?: string; status?: string }) =>
      request<{ results: SyncResult[] }>("/api/kalshi/sync/orders", {
        method: "POST",
        params,
      }),

    all: (params?: { account_id?: string }) =>
      request<{ results: SyncResult[] }>("/api/kalshi/sync/all", {
        method: "POST",
        params,
      }),

    analytics: (params?: { account_id?: string; date?: string }) =>
      request<{ results: SyncResult[] }>("/api/kalshi/sync/analytics", {
        method: "POST",
        params,
      }),
  },
};

// Sync result type
interface SyncResult {
  success: boolean;
  account_id: string;
  data_type: string;
  records_synced: number;
  records_deleted?: number;
  last_cursor?: string;
  error?: string;
  sync_time: string;
}

// =============================================================================
// React Query Key Factory
// =============================================================================

export const queryKeys = {
  // Account management
  accounts: ["kalshi", "accounts"] as const,

  // Portfolio queries (include account_id for proper cache separation)
  balance: (accountId?: string) =>
    accountId
      ? (["kalshi", "balance", accountId] as const)
      : (["kalshi", "balance"] as const),
  positions: (params?: { account_id?: string; [key: string]: unknown }) =>
    ["kalshi", "positions", params] as const,
  orders: (params?: { account_id?: string; [key: string]: unknown }) =>
    ["kalshi", "orders", params] as const,
  fills: (params?: { account_id?: string; [key: string]: unknown }) =>
    ["kalshi", "fills", params] as const,
  fillsEnriched: (params?: { account_id?: string; [key: string]: unknown }) =>
    ["kalshi", "fills", "enriched", params] as const,

  // Market data (not account-specific)
  events: (params?: object) => ["kalshi", "events", params] as const,
  markets: (params?: object) => ["kalshi", "markets", params] as const,
  market: (ticker: string) => ["kalshi", "market", ticker] as const,

  // Analytics (include account_id for proper cache separation)
  analytics: (params?: { account_id?: string; [key: string]: unknown }) =>
    ["kalshi", "analytics", params] as const,
  analyticsSnapshots: (params?: { account_id?: string; start_date?: string; end_date?: string }) =>
    ["kalshi", "analytics", "snapshots", params] as const,

  // Multi-account combined queries
  multiAccount: {
    balance: (accountIds: string[]) =>
      ["kalshi", "multi", "balance", accountIds] as const,
    positions: (accountIds: string[], params?: object) =>
      ["kalshi", "multi", "positions", accountIds, params] as const,
    orders: (accountIds: string[], params?: object) =>
      ["kalshi", "multi", "orders", accountIds, params] as const,
    fills: (accountIds: string[], params?: object) =>
      ["kalshi", "multi", "fills", accountIds, params] as const,
    fillsEnriched: (accountIds: string[], params?: object) =>
      ["kalshi", "multi", "fills", "enriched", accountIds, params] as const,
  },
};

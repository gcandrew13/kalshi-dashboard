/**
 * PropProfessor API Client
 * Communicates with the FastAPI backend for PropProfessor integration
 */

import {
  EVBet,
  EVBetsResponse,
  EVSettings,
  EVSettingsResponse,
  FillContext,
  FillContextResponse,
  CrossBookOdds,
  CrossBookOddsResponse,
  TickerMapping,
  TickerMappingResponse,
} from "./propprofessor-types";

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
// PropProfessor API Client
// =============================================================================

export const propProfessorApi = {
  // +EV Bets endpoints
  evBets: {
    /**
     * Get +EV betting opportunities
     */
    list: (settings?: Partial<EVSettings>) =>
      request<EVBetsResponse>("/api/propprofessor/ev-bets", {
        method: "POST",
        body: settings || {},
      }),
  },

  // Fill Context endpoints
  fillContext: {
    /**
     * Get fill context data for a specific fill
     */
    get: (fillId: string, accountId?: string) =>
      request<FillContextResponse>(`/api/propprofessor/fill-context/${fillId}`, {
        params: { account_id: accountId },
      }),

    /**
     * Trigger fill context data collection
     */
    trigger: (fillId: string, accountId?: string, ticker?: string, fillTimestamp?: string, fillPrice?: number, fillSide?: string, fillAction?: string) =>
      request<{ status: string; fill_id: string }>(`/api/propprofessor/fill-context/${fillId}`, {
        method: "POST",
        params: { account_id: accountId },
        body: ticker ? { ticker, fill_timestamp: fillTimestamp, fill_price: fillPrice, fill_side: fillSide, fill_action: fillAction } : undefined,
      }),

    /**
     * List all fill contexts with optional filters
     */
    list: (params?: { account_id?: string; ticker?: string; limit?: number; offset?: number }) =>
      request<{ contexts: FillContext[]; total: number }>("/api/propprofessor/fill-contexts", {
        params,
      }),
  },

  // Ticker Mapping endpoints
  mapping: {
    /**
     * Get mapping for a Kalshi ticker
     */
    get: (ticker: string) =>
      request<TickerMappingResponse>(`/api/propprofessor/mapping/${encodeURIComponent(ticker)}`),

    /**
     * Trigger mapping discovery for unmapped tickers
     */
    discover: () =>
      request<{ status: string; discovered: number }>("/api/propprofessor/mapping/discover", {
        method: "POST",
      }),

    /**
     * Manually set a mapping
     */
    set: (ticker: string, ppGameId: string, ppSelectionId: string, ppLeague?: string) =>
      request<{ mapping: TickerMapping }>(`/api/propprofessor/mapping/${encodeURIComponent(ticker)}`, {
        method: "PUT",
        body: {
          pp_game_id: ppGameId,
          pp_selection_id: ppSelectionId,
          pp_league: ppLeague,
        },
      }),
  },

  // Cross-Book Odds endpoints
  crossBookOdds: {
    /**
     * Get current odds for multiple tickers
     */
    get: (tickers: string[]) =>
      request<CrossBookOddsResponse>("/api/propprofessor/cross-book-odds", {
        method: "POST",
        body: { tickers },
      }),

    /**
     * Get odds for a single ticker
     */
    getOne: (ticker: string) =>
      request<{ odds: CrossBookOdds }>(`/api/propprofessor/cross-book-odds/${encodeURIComponent(ticker)}`),
  },

  // Selection History endpoints (direct PropProfessor data)
  history: {
    /**
     * Get history for a single selection
     */
    selection: (gameId: string, selectionId: string, startTime?: string, endTime?: string) =>
      request<{ history: unknown[] }>("/api/propprofessor/selection/history", {
        method: "POST",
        body: { game_id: gameId, selection_id: selectionId, start_time: startTime, end_time: endTime },
      }),

    /**
     * Get history for multiple selections
     */
    multiple: (selections: Array<{ gameId: string; selectionId: string }>) =>
      request<{ results: Record<string, unknown[]> }>("/api/propprofessor/selection/multiple_history", {
        method: "POST",
        body: { selections: selections.map(s => ({ game_id: s.gameId, selection_id: s.selectionId })) },
      }),

    /**
     * Get available history keys (games/selections)
     */
    keys: (league?: string, date?: string) =>
      request<{ keys: unknown[] }>("/api/propprofessor/history/keys", {
        method: "POST",
        body: { league, date },
      }),
  },

  // Game Data endpoint
  game: {
    /**
     * Get game metadata and current odds
     */
    get: (gameId: string) =>
      request<{ game: unknown }>(`/api/propprofessor/game/${gameId}`),
  },

  // EV Settings endpoints
  settings: {
    /**
     * Get user's EV settings
     */
    get: (accountId: string) =>
      request<EVSettingsResponse>(`/api/propprofessor/settings/${accountId}`),

    /**
     * Save user's EV settings
     */
    save: (accountId: string, settings: Partial<EVSettings>) =>
      request<EVSettingsResponse>(`/api/propprofessor/settings/${accountId}`, {
        method: "PUT",
        body: settings,
      }),
  },
};

// =============================================================================
// React Query Key Factory
// =============================================================================

export const ppQueryKeys = {
  // EV Bets
  evBets: (settings?: Partial<EVSettings>) =>
    ["propprofessor", "ev-bets", settings] as const,

  // Fill Context
  fillContext: (fillId: string) =>
    ["propprofessor", "fill-context", fillId] as const,
  fillContexts: (params?: { account_id?: string; ticker?: string }) =>
    ["propprofessor", "fill-contexts", params] as const,

  // Ticker Mapping
  mapping: (ticker: string) =>
    ["propprofessor", "mapping", ticker] as const,

  // Cross-Book Odds
  crossBookOdds: (tickers: string[]) =>
    ["propprofessor", "cross-book", tickers] as const,
  crossBookOddsOne: (ticker: string) =>
    ["propprofessor", "cross-book", ticker] as const,

  // History
  selectionHistory: (gameId: string, selectionId: string) =>
    ["propprofessor", "history", gameId, selectionId] as const,
  historyKeys: (league?: string, date?: string) =>
    ["propprofessor", "history-keys", league, date] as const,

  // Game
  game: (gameId: string) =>
    ["propprofessor", "game", gameId] as const,

  // Settings
  settings: (accountId: string) =>
    ["propprofessor", "settings", accountId] as const,
};

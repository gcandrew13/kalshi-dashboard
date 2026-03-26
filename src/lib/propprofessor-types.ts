/**
 * PropProfessor API Types
 * Types for +EV betting, fill context analysis, and cross-book odds
 */

// =============================================================================
// +EV Bet Types
// =============================================================================

export interface EVBet {
  id: string;
  gameId: string;
  selectionId: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  market: string;
  selection: string;
  book: string;
  odds: number;
  ev: number;
  liquidity: number;
  isLive: boolean;
  timestamp?: string;
  additionalData?: {
    ticker?: string;
    side?: string;
    centOdds?: number;
    fairOdds?: number;
    pinnacleOdds?: number;
  };
}

export interface EVBetsResponse {
  bets: EVBet[];
  timestamp: string;
}

// =============================================================================
// Fill Context Types
// =============================================================================

export interface OddsSnapshot {
  timestamp: string;
  yesBid?: number;
  yesAsk?: number;
  noBid?: number;
  noAsk?: number;
  lastPrice?: number;
  volume?: number;
}

export interface BookSnapshot {
  "5s"?: OddsSnapshot[];
  "10s"?: OddsSnapshot[];
  "15s"?: OddsSnapshot[];
  "30s"?: OddsSnapshot[];
}

export interface FillContext {
  id: string;
  fillId: string;
  accountId?: string;
  ticker: string;
  fillTimestamp: string;
  fillPrice: number;
  fillSide: "yes" | "no";
  fillAction: "buy" | "sell";

  // PropProfessor mapping
  ppGameId?: string;
  ppSelectionId?: string;
  mappingStatus: "pending" | "mapped" | "unmappable";

  // Data status
  dataStatus: "fetching" | "complete" | "no_data" | "error";
  errorMessage?: string;

  // Edge metrics
  edgeAtFill?: number;
  edgeRetained5s?: number;
  edgeRetained10s?: number;
  edgeRetained15s?: number;
  edgeRetained30s?: number;

  // Snapshots
  snapshots?: {
    kalshiPre?: BookSnapshot;
    kalshiPost?: BookSnapshot;
    pinnaclePre?: BookSnapshot;
    pinnaclePost?: BookSnapshot;
    bookmakerPre?: BookSnapshot;
    bookmakerPost?: BookSnapshot;
  };

  createdAt: string;
}

export interface FillContextResponse {
  context: FillContext;
}

// =============================================================================
// Ticker Mapping Types
// =============================================================================

export interface TickerMapping {
  id: string;
  kalshiTicker: string;
  kalshiEventTicker?: string;
  ppGameId?: string;
  ppSelectionId?: string;
  ppLeague?: string;
  mappingMethod?: "auto" | "manual" | "fuzzy";
  confidenceScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TickerMappingResponse {
  mapping: TickerMapping | null;
  found: boolean;
}

// =============================================================================
// Cross-Book Odds Types
// =============================================================================

export interface CrossBookOdds {
  ticker: string;
  kalshi?: {
    yesBid: number;
    yesAsk: number;
    noBid: number;
    noAsk: number;
    lastPrice: number;
  };
  pinnacle?: {
    yes: number; // American odds
    no: number;
    line?: number;
    timestamp: string;
  };
  bookmaker?: {
    yes: number; // American odds
    no: number;
    line?: number;
    timestamp: string;
  };
  lastUpdated: string;
}

export interface CrossBookOddsResponse {
  odds: Record<string, CrossBookOdds>;
  timestamp: string;
}

// =============================================================================
// EV Settings Types
// =============================================================================

export interface EVSettings {
  enabledLeagues: string[];
  minEV: number;
  maxEV: number;
  minOdds: number;
  maxOdds: number;
  enabledMarketTypes: string[];
  refreshIntervalSeconds: number;
}

export interface EVSettingsResponse {
  settings: EVSettings;
}

// Default EV settings
export const DEFAULT_EV_SETTINGS: EVSettings = {
  enabledLeagues: ["NBA", "NFL", "MLB", "NHL", "NCAAB"],
  minEV: 1.0,
  maxEV: 50.0,
  minOdds: -500,
  maxOdds: 500,
  enabledMarketTypes: ["spread", "total", "moneyline", "props"],
  refreshIntervalSeconds: 5,
};

// Available leagues for filtering
export const AVAILABLE_LEAGUES = [
  "NBA",
  "NFL",
  "MLB",
  "NHL",
  "NCAAB",
  "NCAAF",
  "UFC",
  "SOCCER",
  "TENNIS",
  "GOLF",
] as const;

// Available market types for filtering
export const AVAILABLE_MARKET_TYPES = [
  "spread",
  "total",
  "moneyline",
  "props",
  "player_props",
  "game_props",
  "team_props",
] as const;

// =============================================================================
// PropProfessor API Request Types
// =============================================================================

export interface SelectionHistoryRequest {
  gameId: string;
  selectionId: string;
  startTime?: string;
  endTime?: string;
}

export interface MultipleHistoryRequest {
  selections: SelectionHistoryRequest[];
}

export interface HistoryKeysRequest {
  league?: string;
  date?: string;
}

export interface GameDataRequest {
  gameId: string;
}

// =============================================================================
// Utility Functions
// =============================================================================

/**
 * Convert American odds to implied probability
 */
export function americanToImplied(american: number): number {
  if (american > 0) {
    return 100 / (american + 100);
  }
  return Math.abs(american) / (Math.abs(american) + 100);
}

/**
 * Convert implied probability to American odds
 */
export function impliedToAmerican(implied: number): number {
  if (implied >= 0.5) {
    return Math.round(-100 * implied / (1 - implied));
  }
  return Math.round(100 * (1 - implied) / implied);
}

/**
 * Convert Kalshi cents to implied probability
 */
export function kalshiCentsToImplied(cents: number): number {
  return cents / 100;
}

/**
 * Calculate edge at fill time
 */
export function calculateEdgeAtFill(
  fillPrice: number, // Kalshi price in cents (0-100)
  fillSide: "yes" | "no",
  sharpOdds: number // American odds from Pinnacle/BookMaker
): number {
  const sharpImplied = americanToImplied(sharpOdds);
  const kalshiImplied = fillPrice / 100;

  if (fillSide === "yes") {
    return (sharpImplied - kalshiImplied) * 100; // As percentage
  } else {
    return ((1 - sharpImplied) - (1 - kalshiImplied)) * 100;
  }
}

/**
 * Calculate edge retention percentage
 */
export function calculateEdgeRetention(
  edgeAtFill: number,
  edgeAfter: number
): number {
  if (edgeAtFill === 0) return 0;
  return (edgeAfter / edgeAtFill) * 100;
}

/**
 * Format American odds for display
 */
export function formatAmericanOdds(odds: number): string {
  if (odds > 0) return `+${odds}`;
  return String(odds);
}

/**
 * Format EV percentage for display
 */
export function formatEV(ev: number): string {
  return `${ev >= 0 ? "+" : ""}${ev.toFixed(1)}%`;
}

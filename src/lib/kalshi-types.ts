/**
 * Kalshi API Types
 * Based on Kalshi REST API v2 documentation
 */

// =============================================================================
// Account Types (Multi-Account Support)
// =============================================================================

export interface Account {
  account_id: string;
  name: string;
  color: string;
}

export interface AccountsResponse {
  accounts: Account[];
  default_account_id: string | null;
}

// =============================================================================
// Portfolio Types
// =============================================================================

export interface Balance {
  balance: number; // Total balance in cents
  available_balance: number; // Available for trading in cents
  portfolio_value: number; // Current portfolio value in cents
  account_id?: string; // Multi-account support
}

export interface Position {
  ticker: string;
  market_title: string;
  event_ticker: string;
  event_title: string;
  series_ticker: string;
  category: string;
  position: number; // Number of contracts (positive = yes, negative = no)
  total_cost: number; // Total cost basis in cents
  resting_order_count: number;
  market_result?: "yes" | "no" | null;
  settlement_value?: number;
  last_price: number; // Last traded price in cents
  market_status: "open" | "closed" | "settled";
  expiration_time: string;
  account_id?: string; // Multi-account support
}

export interface Order {
  order_id: string;
  ticker: string;
  market_title: string;
  event_ticker: string;
  client_order_id?: string;
  side: "yes" | "no";
  action: "buy" | "sell";
  type: "limit" | "market";
  status: "pending" | "open" | "filled" | "canceled" | "expired";
  yes_price: number; // Limit price in cents (1-99)
  no_price: number;
  original_count: number;
  remaining_count: number;
  filled_count: number;
  created_time: string;
  updated_time: string;
  expiration_time?: string;
  filled_avg_price?: number;
  fees?: number;
  account_id?: string; // Multi-account support
}

export interface Fill {
  fill_id: string;
  order_id: string;
  ticker: string;
  market_title: string;
  event_ticker: string;
  side: "yes" | "no";
  action: "buy" | "sell";
  count: number;
  price: number; // Execution price in cents
  created_time: string;
  is_taker: boolean;
  fees: number;
  account_id?: string; // Multi-account support

  // Enriched fields (from /portfolio/fills/enriched endpoint)
  current_price?: number | null;
  market_status?: "open" | "closed" | "settled" | "unknown";
  unrealized_pnl?: number | null;
  yes_bid?: number | null;
  yes_ask?: number | null;
  volume_24h?: number | null;
  result?: "yes" | "no" | null;
}

// =============================================================================
// Market Types
// =============================================================================

export interface Event {
  event_ticker: string;
  series_ticker: string;
  title: string;
  category: string;
  sub_title?: string;
  mutually_exclusive: boolean;
  status: "open" | "closed";
  settlement_timer?: number;
  markets_count: number;
}

export interface Market {
  ticker: string;
  event_ticker: string;
  market_type: string;
  title: string;
  subtitle?: string;
  yes_bid: number;
  yes_ask: number;
  no_bid: number;
  no_ask: number;
  last_price: number;
  volume: number;
  volume_24h: number;
  open_interest: number;
  status: "open" | "closed" | "settled";
  result?: "yes" | "no";
  expiration_time: string;
  close_time: string;
  rules_primary?: string;
}

export interface Series {
  series_ticker: string;
  category: string;
  title: string;
  subtitle?: string;
}

// =============================================================================
// Analytics Types
// =============================================================================

export interface PnLSummary {
  total_pnl: number; // Total P&L in cents
  realized_pnl: number;
  unrealized_pnl: number;
  total_fees: number;
  total_volume: number;
  win_count: number;
  loss_count: number;
  win_rate: number;
}

export interface PnLByCategory {
  category: string;
  pnl: number;
  volume: number;
  trade_count: number;
}

export interface EquityPoint {
  timestamp: number;
  equity: number; // In cents
  pnl: number;
}

export interface TradeDistribution {
  bucket: string;
  count: number;
  total_pnl: number;
}

export interface AnalyticsSnapshot {
  id?: string;
  account_id: string;
  kalshi_account_id?: string;
  snapshot_date: string;
  total_pnl: number;
  realized_pnl: number;
  unrealized_pnl: number;
  portfolio_value: number;
  cash_balance?: number;
  win_count: number;
  loss_count: number;
  total_volume?: number;
  total_fees?: number;
}

export interface AnalyticsSnapshotsResponse {
  snapshots: AnalyticsSnapshot[];
}

// =============================================================================
// API Response Types
// =============================================================================

export interface BalanceResponse {
  balance: Balance;
}

export interface PositionsResponse {
  cursor?: string;
  positions: Position[];
}

export interface OrdersResponse {
  cursor?: string;
  orders: Order[];
}

export interface FillsResponse {
  cursor?: string;
  fills: Fill[];
}

export interface EventsResponse {
  cursor?: string;
  events: Event[];
}

export interface MarketsResponse {
  cursor?: string;
  markets: Market[];
}

export interface AnalyticsResponse {
  summary: PnLSummary;
  by_category: PnLByCategory[];
  equity_curve: EquityPoint[];
  trade_distribution?: TradeDistribution[];
}

// =============================================================================
// WebSocket Types
// =============================================================================

export interface WSMessage {
  type: "subscribe" | "unsubscribe" | "message" | "ping" | "pong";
  id?: number;
  channel?: string;
  msg?: WSPayload;
}

export type WSPayload =
  | FillMessage
  | OrderUpdateMessage
  | PositionUpdateMessage
  | TickerMessage;

export interface FillMessage {
  type: "fill";
  data: Fill;
}

export interface OrderUpdateMessage {
  type: "order_update";
  data: Order;
}

export interface PositionUpdateMessage {
  type: "position_update";
  data: {
    ticker: string;
    position: number;
    total_cost: number;
    last_price: number;
  };
}

export interface TickerMessage {
  type: "ticker";
  data: {
    ticker: string;
    // Prices may come as numbers (cents) or dollar strings ("0.52")
    yes_bid?: number | string;
    yes_ask?: number | string;
    yes_bid_dollars?: string;
    yes_ask_dollars?: string;
    no_bid?: number | string;
    no_ask?: number | string;
    no_bid_dollars?: string;
    no_ask_dollars?: string;
    last_price?: number | string;
    last_price_dollars?: string;
    volume?: number;
    volume_24h?: number;
    volume_24h_fp?: string;
  };
}

// =============================================================================
// Dashboard Grouping Types
// =============================================================================

export interface GroupedPosition {
  sport: string;
  series: string;
  event: string;
  positions: Position[];
  totalPnl: number;
  totalExposure: number;
}

export type SportCategory = "NFL" | "NBA" | "MLB" | "NHL" | "POLITICS" | "OTHER";

export function categorizeEvent(category: string): SportCategory {
  const upper = category.toUpperCase();
  if (upper.includes("NFL") || upper.includes("FOOTBALL")) return "NFL";
  if (upper.includes("NBA") || upper.includes("BASKETBALL")) return "NBA";
  if (upper.includes("MLB") || upper.includes("BASEBALL")) return "MLB";
  if (upper.includes("NHL") || upper.includes("HOCKEY")) return "NHL";
  if (upper.includes("POLITIC") || upper.includes("ELECTION")) return "POLITICS";
  return "OTHER";
}

// =============================================================================
// Utility Functions
// =============================================================================

export function centsToDisplay(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function priceToPercent(price: number): string {
  return `${price}%`;
}

export function formatPnL(cents: number): { text: string; className: string } {
  const formatted = centsToDisplay(cents);
  const isPositive = cents >= 0;
  return {
    text: isPositive ? `+${formatted}` : formatted,
    className: isPositive ? "pnl-positive" : "pnl-negative",
  };
}

export function calculateUnrealizedPnL(position: Position): number {
  // P&L = (current_price - avg_cost) * abs(position)
  const qty = Math.abs(position.position);
  if (qty === 0) return 0; // Guard against division by zero

  const avgCost = position.total_cost / qty;
  const currentValue = position.position > 0
    ? position.last_price
    : 100 - position.last_price;
  return (currentValue - avgCost) * qty;
}

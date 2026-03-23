import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check if Supabase is configured
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Create client only if configured, otherwise null
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// Database types for Kalshi dashboard tables
export interface KalshiUserAccount {
  id: string;
  kalshi_account_id: string;
  account_name: string | null;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface KalshiFill {
  id: string;
  fill_id: string;
  account_id: string | null;
  order_id: string | null;
  ticker: string;
  event_ticker: string | null;
  market_title: string | null;
  side: "yes" | "no";
  action: "buy" | "sell";
  count: number;
  price: number;
  fees: number;
  is_taker: boolean | null;
  created_time: string | null;
  current_price: number | null;
  market_status: string | null;
  unrealized_pnl: number | null;
  synced_at: string;
}

export interface KalshiPosition {
  id: string;
  account_id: string | null;
  ticker: string;
  event_ticker: string | null;
  market_title: string | null;
  event_title: string | null;
  category: string | null;
  position: number;
  total_cost: number | null;
  last_price: number | null;
  market_status: string | null;
  expiration_time: string | null;
  synced_at: string;
}

export interface KalshiOrder {
  id: string;
  order_id: string;
  account_id: string | null;
  ticker: string;
  event_ticker: string | null;
  market_title: string | null;
  side: "yes" | "no";
  action: "buy" | "sell";
  type: string | null;
  status: string | null;
  yes_price: number | null;
  no_price: number | null;
  original_count: number | null;
  remaining_count: number | null;
  filled_count: number | null;
  created_time: string | null;
  updated_time: string | null;
  synced_at: string;
}

export interface KalshiUserPreferences {
  id: string;
  account_id: string | null;
  theme: string;
  density: "comfortable" | "compact" | "dense";
  columns_config: Record<string, unknown>;
  filters_config: Record<string, unknown>;
  updated_at: string;
}

export interface KalshiAnalyticsSnapshot {
  id: string;
  account_id: string | null;
  snapshot_date: string;
  total_pnl: number | null;
  realized_pnl: number | null;
  unrealized_pnl: number | null;
  portfolio_value: number | null;
  cash_balance: number | null;
  win_count: number;
  loss_count: number;
  total_volume: number;
  total_fees: number;
  created_at: string;
}

// Helper functions for Supabase operations
// These functions gracefully handle the case where Supabase is not configured

export async function getOrCreateAccount(kalshiAccountId: string, name?: string, color?: string) {
  if (!supabase) return null;

  // Try to get existing account
  const { data: existing } = await supabase
    .from("kalshi_user_accounts")
    .select("*")
    .eq("kalshi_account_id", kalshiAccountId)
    .single();

  if (existing) {
    return existing as KalshiUserAccount;
  }

  // Create new account
  const { data: created, error } = await supabase
    .from("kalshi_user_accounts")
    .insert({
      kalshi_account_id: kalshiAccountId,
      account_name: name || null,
      color: color || "#71717a",
    })
    .select()
    .single();

  if (error) throw error;
  return created as KalshiUserAccount;
}

export async function syncFills(fills: KalshiFill[]) {
  if (!supabase || fills.length === 0) return;

  const { error } = await supabase
    .from("kalshi_fills")
    .upsert(fills, { onConflict: "fill_id,account_id" });

  if (error) throw error;
}

export async function syncPositions(positions: KalshiPosition[]) {
  if (!supabase || positions.length === 0) return;

  const { error } = await supabase
    .from("kalshi_positions")
    .upsert(positions, { onConflict: "ticker,account_id" });

  if (error) throw error;
}

export async function syncOrders(orders: KalshiOrder[]) {
  if (!supabase || orders.length === 0) return;

  const { error } = await supabase
    .from("kalshi_orders")
    .upsert(orders, { onConflict: "order_id,account_id" });

  if (error) throw error;
}

export async function getUserPreferences(accountId: string) {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("kalshi_user_preferences")
    .select("*")
    .eq("account_id", accountId)
    .single();

  if (error && error.code !== "PGRST116") throw error;
  return data as KalshiUserPreferences | null;
}

export async function saveUserPreferences(
  accountId: string,
  preferences: Partial<Omit<KalshiUserPreferences, "id" | "account_id" | "updated_at">>
) {
  if (!supabase) return;

  const { error } = await supabase
    .from("kalshi_user_preferences")
    .upsert(
      {
        account_id: accountId,
        ...preferences,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "account_id" }
    );

  if (error) throw error;
}

export async function getAnalyticsSnapshots(
  accountId: string,
  startDate?: Date,
  endDate?: Date
) {
  if (!supabase) return [];

  let query = supabase
    .from("kalshi_analytics_snapshots")
    .select("*")
    .eq("account_id", accountId)
    .order("snapshot_date", { ascending: true });

  if (startDate) {
    query = query.gte("snapshot_date", startDate.toISOString().split("T")[0]);
  }
  if (endDate) {
    query = query.lte("snapshot_date", endDate.toISOString().split("T")[0]);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as KalshiAnalyticsSnapshot[];
}

export async function saveAnalyticsSnapshot(snapshot: Omit<KalshiAnalyticsSnapshot, "id" | "created_at">) {
  if (!supabase) return;

  const { error } = await supabase
    .from("kalshi_analytics_snapshots")
    .upsert(snapshot, { onConflict: "account_id,snapshot_date" });

  if (error) throw error;
}

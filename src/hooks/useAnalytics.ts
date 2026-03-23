"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import { useMemo } from "react";
import { format } from "date-fns";
import { useAccountStore, useIsMultiAccountMode } from "@/stores/accountStore";
import {
  AnalyticsResponse,
  PnLSummary,
  PnLByCategory,
  EquityPoint,
  TradeDistribution,
  AnalyticsSnapshot,
} from "@/lib/kalshi-types";

export type ViewMode = "aggregate" | "per-account";

interface AnalyticsParams {
  startDate?: Date;
  endDate?: Date;
  category?: string;
  viewMode?: ViewMode;
}

interface PerAccountData {
  accountId: string;
  data: AnalyticsResponse;
}

interface UseAnalyticsReturn {
  data: AnalyticsResponse | undefined;
  perAccountData: PerAccountData[];
  snapshots: AnalyticsSnapshot[];
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
}

export function useAnalytics(params: AnalyticsParams = {}): UseAnalyticsReturn {
  const { startDate, endDate, category, viewMode = "aggregate" } = params;
  const { selectedAccountIds } = useAccountStore();
  const isMultiAccount = useIsMultiAccountMode();

  const queryParams = useMemo(() => {
    return {
      start_date: startDate ? format(startDate, "yyyy-MM-dd") : undefined,
      end_date: endDate ? format(endDate, "yyyy-MM-dd") : undefined,
      category,
    };
  }, [startDate, endDate, category]);

  // Determine which accounts to fetch
  const accountsToFetch = useMemo(() => {
    if (!isMultiAccount || selectedAccountIds.length === 0) {
      return [undefined];
    }
    return selectedAccountIds;
  }, [isMultiAccount, selectedAccountIds]);

  // Fetch analytics for each selected account
  const queries = useQueries({
    queries: accountsToFetch.map((accountId) => ({
      queryKey: queryKeys.analytics({ ...queryParams, account_id: accountId }),
      queryFn: () => api.analytics.pnl({ ...queryParams, account_id: accountId }),
      staleTime: 60000, // 1 minute
    })),
  });

  // Fetch historical snapshots for equity curve
  const snapshotsQuery = useQuery({
    queryKey: queryKeys.analyticsSnapshots({
      start_date: queryParams.start_date,
      end_date: queryParams.end_date,
    }),
    queryFn: () =>
      api.analytics.snapshots({
        start_date: queryParams.start_date,
        end_date: queryParams.end_date,
      }),
    staleTime: 300000, // 5 minutes
  });

  // Per-account data for "per-account" view mode
  const perAccountData = useMemo((): PerAccountData[] => {
    return queries
      .map((q, index) => {
        const accountId = accountsToFetch[index];
        if (!q.data || !accountId) return null;
        return {
          accountId,
          data: q.data as AnalyticsResponse,
        };
      })
      .filter((item): item is PerAccountData => item !== null);
  }, [queries, accountsToFetch]);

  // Combine analytics from all accounts
  const combinedData = useMemo((): AnalyticsResponse | undefined => {
    const validResults = queries.filter((q) => q.data).map((q) => q.data as AnalyticsResponse);
    if (validResults.length === 0) return undefined;

    // Aggregate summaries
    const summary: PnLSummary = validResults.reduce(
      (acc, result) => ({
        total_pnl: acc.total_pnl + result.summary.total_pnl,
        realized_pnl: acc.realized_pnl + result.summary.realized_pnl,
        unrealized_pnl: acc.unrealized_pnl + result.summary.unrealized_pnl,
        total_fees: acc.total_fees + result.summary.total_fees,
        total_volume: acc.total_volume + result.summary.total_volume,
        win_count: acc.win_count + result.summary.win_count,
        loss_count: acc.loss_count + result.summary.loss_count,
        win_rate: 0, // Will calculate below
      }),
      {
        total_pnl: 0,
        realized_pnl: 0,
        unrealized_pnl: 0,
        total_fees: 0,
        total_volume: 0,
        win_count: 0,
        loss_count: 0,
        win_rate: 0,
      }
    );

    // Calculate combined win rate
    const totalTrades = summary.win_count + summary.loss_count;
    summary.win_rate = totalTrades > 0 ? (summary.win_count / totalTrades) * 100 : 0;

    // Aggregate by category
    const categoryMap = new Map<string, PnLByCategory>();
    validResults.forEach((result) => {
      result.by_category.forEach((cat) => {
        const existing = categoryMap.get(cat.category);
        if (existing) {
          existing.pnl += cat.pnl;
          existing.volume += cat.volume;
          existing.trade_count += cat.trade_count;
        } else {
          categoryMap.set(cat.category, { ...cat });
        }
      });
    });
    const by_category = Array.from(categoryMap.values());

    // Combine equity curves (merge by timestamp, sum equities)
    const equityMap = new Map<number, EquityPoint>();
    validResults.forEach((result) => {
      result.equity_curve.forEach((point) => {
        const existing = equityMap.get(point.timestamp);
        if (existing) {
          existing.equity += point.equity;
          existing.pnl += point.pnl;
        } else {
          equityMap.set(point.timestamp, { ...point });
        }
      });
    });
    const equity_curve = Array.from(equityMap.values()).sort((a, b) => a.timestamp - b.timestamp);

    // Combine trade distributions
    const distributionMap = new Map<string, TradeDistribution>();
    validResults.forEach((result) => {
      (result.trade_distribution || []).forEach((dist) => {
        const existing = distributionMap.get(dist.bucket);
        if (existing) {
          existing.count += dist.count;
          existing.total_pnl += dist.total_pnl;
        } else {
          distributionMap.set(dist.bucket, { ...dist });
        }
      });
    });
    const trade_distribution = Array.from(distributionMap.values());

    return { summary, by_category, equity_curve, trade_distribution };
  }, [queries]);

  // Derive loading and error states
  const isLoading = queries.some((q) => q.isLoading) || snapshotsQuery.isLoading;
  const isFetching = queries.some((q) => q.isFetching) || snapshotsQuery.isFetching;
  const error = queries.find((q) => q.error)?.error || snapshotsQuery.error;

  return {
    data: combinedData,
    perAccountData,
    snapshots: snapshotsQuery.data?.snapshots || [],
    isLoading,
    isFetching,
    error: error as Error | null,
  };
}

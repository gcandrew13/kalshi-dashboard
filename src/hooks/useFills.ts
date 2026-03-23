"use client";

import { useQueries } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import { Fill } from "@/lib/kalshi-types";
import { useFilterStore, DateRangePreset } from "@/stores/filterStore";
import { useAccountStore, useIsMultiAccountMode } from "@/stores/accountStore";
import { useMemo } from "react";
import { subDays, startOfDay, format } from "date-fns";

interface UseFillsOptions {
  enriched?: boolean;
}

function getDateRange(preset: DateRangePreset): { start?: string; end?: string } {
  const now = new Date();

  switch (preset) {
    case "today":
      return {
        start: format(startOfDay(now), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      };
    case "7d":
      return {
        start: format(subDays(now, 7), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      };
    case "30d":
      return {
        start: format(subDays(now, 30), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      };
    case "90d":
      return {
        start: format(subDays(now, 90), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
      };
    case "all":
    default:
      return {};
  }
}

export function useFills(options: UseFillsOptions = {}) {
  const { enriched = true } = options;
  const { fillDateRange, fillSearchQuery, showSettledFills } = useFilterStore();
  const { selectedAccountIds } = useAccountStore();
  const isMultiAccount = useIsMultiAccountMode();
  const { start, end } = getDateRange(fillDateRange);

  // Use a stable refetch interval - fills don't need frequent updates
  // 2 minute interval for background refresh
  const REFETCH_INTERVAL = 120000;

  // Determine which accounts to fetch
  const accountsToFetch = useMemo(() => {
    if (!isMultiAccount || selectedAccountIds.length === 0) {
      return [undefined];
    }
    return selectedAccountIds;
  }, [isMultiAccount, selectedAccountIds]);

  // Fetch fills for each selected account (use enriched endpoint by default)
  const queries = useQueries({
    queries: accountsToFetch.map((accountId) => ({
      queryKey: enriched
        ? queryKeys.fillsEnriched({
            account_id: accountId,
            start,
            end,
            limit: 200,
            active_only: !showSettledFills,
          })
        : queryKeys.fills({ account_id: accountId, start, end, limit: 200 }),
      queryFn: () =>
        enriched
          ? api.portfolio.fillsEnriched({
              account_id: accountId,
              start_time: start,
              end_time: end,
              limit: 200,
              active_only: !showSettledFills,
            })
          : api.portfolio.fills({
              account_id: accountId,
              start_time: start,
              end_time: end,
              limit: 200,
            }),
      refetchInterval: REFETCH_INTERVAL,
      refetchIntervalInBackground: false,
      staleTime: 60000, // Consider data fresh for 1 minute
    })),
  });

  // Extract just the data from queries for stable dependency
  const queryData = queries.map(q => q.data);

  // Combine fills from all accounts
  const allFills = useMemo(() => {
    const fills: Fill[] = [];
    queryData.forEach((data) => {
      if (data?.fills) {
        fills.push(...data.fills);
      }
    });
    return fills;
  }, [queryData]);

  // Derive loading and error states
  const isLoading = queries.some((q) => q.isLoading);
  const isFetching = queries.some((q) => q.isFetching);
  const error = queries.find((q) => q.error)?.error;

  const filteredFills = useMemo(() => {
    let fills = allFills;

    // Filter by selected accounts in multi-account mode
    if (isMultiAccount && selectedAccountIds.length > 0) {
      fills = fills.filter(
        (f) => f.account_id && selectedAccountIds.includes(f.account_id)
      );
    }

    // Filter by search query
    if (fillSearchQuery) {
      const q = fillSearchQuery.toLowerCase();
      fills = fills.filter(
        (f) =>
          f.ticker.toLowerCase().includes(q) ||
          f.market_title.toLowerCase().includes(q) ||
          f.order_id.toLowerCase().includes(q)
      );
    }

    // Sort by created_time descending
    fills.sort((a, b) =>
      new Date(b.created_time).getTime() - new Date(a.created_time).getTime()
    );

    return fills;
  }, [allFills, isMultiAccount, selectedAccountIds, fillSearchQuery]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const fills = filteredFills;
    const totalVolume = fills.reduce((sum, f) => sum + f.count * f.price, 0);
    const totalFees = fills.reduce((sum, f) => sum + f.fees, 0);
    const buyCount = fills.filter((f) => f.action === "buy").length;
    const sellCount = fills.filter((f) => f.action === "sell").length;

    // Calculate total unrealized P&L from enriched fills
    const totalUnrealizedPnl = fills.reduce((sum, f) => {
      if (f.unrealized_pnl != null && f.market_status !== "settled") {
        return sum + f.unrealized_pnl;
      }
      return sum;
    }, 0);

    // Count active vs settled
    const activeFills = fills.filter((f) => f.market_status !== "settled").length;
    const settledFills = fills.filter((f) => f.market_status === "settled").length;

    return {
      totalTrades: fills.length,
      totalVolume,
      totalFees,
      buyCount,
      sellCount,
      totalUnrealizedPnl,
      activeFills,
      settledFills,
    };
  }, [filteredFills]);

  // Refetch all queries
  const refetch = () => {
    queries.forEach((q) => q.refetch());
  };

  return {
    isLoading,
    isFetching,
    error,
    refetch,
    fills: filteredFills,
    stats,
  };
}

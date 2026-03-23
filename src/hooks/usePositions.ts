"use client";

import { useQueries } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import { Position, categorizeEvent } from "@/lib/kalshi-types";
import { useFilterStore } from "@/stores/filterStore";
import { useAccountStore, useIsMultiAccountMode } from "@/stores/accountStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { usePageVisibility } from "./usePageVisibility";
import { useMemo } from "react";

export function usePositions() {
  const { positionSports, positionSearchQuery, showSettledPositions } = useFilterStore();
  const { accounts, selectedAccountIds } = useAccountStore();
  const isMultiAccount = useIsMultiAccountMode();
  const wsConnected = useDashboardStore((s) => s.wsConnected);
  const isVisible = usePageVisibility();

  // Adaptive polling: stop when hidden, slow when WS connected
  const getRefetchInterval = () => {
    if (!isVisible) return false;        // Stop when tab hidden
    if (wsConnected) return 120000;      // 2 min backup when WS active
    return 30000;                         // 30s fallback when WS down
  };

  // Determine which accounts to fetch
  const accountsToFetch = useMemo(() => {
    if (!isMultiAccount || selectedAccountIds.length === 0) {
      // Single account mode or no selection - use default
      return [undefined];
    }
    return selectedAccountIds;
  }, [isMultiAccount, selectedAccountIds]);

  // Fetch positions for each selected account
  const queries = useQueries({
    queries: accountsToFetch.map((accountId) => ({
      queryKey: queryKeys.positions({ account_id: accountId, limit: 100 }),
      queryFn: () => api.portfolio.positions({ account_id: accountId, limit: 100 }),
      refetchInterval: getRefetchInterval(),
      refetchIntervalInBackground: false,
    })),
  });

  // Combine positions from all accounts
  const allPositions = useMemo(() => {
    const positions: Position[] = [];
    queries.forEach((q) => {
      if (q.data?.positions) {
        positions.push(...q.data.positions);
      }
    });
    return positions;
  }, [queries]);

  // Derive loading and error states
  const isLoading = queries.some((q) => q.isLoading);
  const isFetching = queries.some((q) => q.isFetching);
  const error = queries.find((q) => q.error)?.error;

  const filteredPositions = useMemo(() => {
    let positions = allPositions;

    // Filter by selected accounts in multi-account mode
    if (isMultiAccount && selectedAccountIds.length > 0) {
      positions = positions.filter(
        (p) => p.account_id && selectedAccountIds.includes(p.account_id)
      );
    }

    // Filter by settlement status
    if (!showSettledPositions) {
      positions = positions.filter((p) => p.market_status !== "settled");
    }

    // Filter by sport category
    if (positionSports.length > 0) {
      positions = positions.filter((p) =>
        positionSports.includes(categorizeEvent(p.category))
      );
    }

    // Filter by search query
    if (positionSearchQuery) {
      const query = positionSearchQuery.toLowerCase();
      positions = positions.filter(
        (p) =>
          p.ticker.toLowerCase().includes(query) ||
          p.market_title.toLowerCase().includes(query) ||
          p.event_title.toLowerCase().includes(query)
      );
    }

    return positions;
  }, [allPositions, isMultiAccount, selectedAccountIds, positionSports, positionSearchQuery, showSettledPositions]);

  // Group positions by event
  const groupedPositions = useMemo(() => {
    const groups: Record<string, Position[]> = {};
    filteredPositions.forEach((p) => {
      const key = p.event_ticker;
      if (!groups[key]) groups[key] = [];
      groups[key].push(p);
    });
    return groups;
  }, [filteredPositions]);

  // Refetch all queries
  const refetch = () => {
    queries.forEach((q) => q.refetch());
  };

  return {
    isLoading,
    isFetching,
    error,
    refetch,
    positions: filteredPositions,
    groupedPositions,
  };
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { propProfessorApi, ppQueryKeys } from "@/lib/propprofessor-api";
import { useEVSettings } from "@/stores/evSettingsStore";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import { EVBet } from "@/lib/propprofessor-types";

interface UseEVBetsOptions {
  enabled?: boolean;
}

interface UseEVBetsReturn {
  bets: EVBet[];
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  refetch: () => void;
  lastUpdated: string | null;
}

/**
 * Hook for fetching +EV betting opportunities with automatic polling.
 *
 * Features:
 * - Uses EV settings from store for filtering
 * - Polls at configured interval (default 5s)
 * - Pauses polling when tab is not visible
 * - Filters results based on user preferences
 */
export function useEVBets(options: UseEVBetsOptions = {}): UseEVBetsReturn {
  const { enabled = true } = options;
  const settings = useEVSettings();
  const isPageVisible = usePageVisibility();

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ppQueryKeys.evBets(settings),
    queryFn: () => propProfessorApi.evBets.list(settings),
    enabled: enabled && isPageVisible,
    refetchInterval: isPageVisible ? settings.refreshIntervalSeconds * 1000 : false,
    staleTime: 1000, // 1 second
    gcTime: 30000, // 30 seconds
    retry: 2,
    retryDelay: 1000,
  });

  // Filter bets based on settings (in case API doesn't fully filter)
  const filteredBets = (data?.bets || []).filter((bet) => {
    // Filter by league
    if (settings.enabledLeagues.length > 0 && !settings.enabledLeagues.includes(bet.league)) {
      return false;
    }

    // Filter by EV range
    if (bet.ev < settings.minEV || bet.ev > settings.maxEV) {
      return false;
    }

    // Filter by odds range
    if (bet.odds < settings.minOdds || bet.odds > settings.maxOdds) {
      return false;
    }

    // Filter by market type (if market type is available)
    if (settings.enabledMarketTypes.length > 0 && bet.market) {
      const marketLower = bet.market.toLowerCase();
      const hasMatch = settings.enabledMarketTypes.some((type) =>
        marketLower.includes(type.toLowerCase())
      );
      if (!hasMatch) return false;
    }

    return true;
  });

  // Sort by EV descending
  const sortedBets = [...filteredBets].sort((a, b) => b.ev - a.ev);

  return {
    bets: sortedBets,
    isLoading,
    isFetching,
    error: error as Error | null,
    refetch,
    lastUpdated: data?.timestamp || null,
  };
}

/**
 * Hook for subscribing to a specific ticker's EV data.
 */
export function useTickerEV(ticker: string): EVBet | undefined {
  const { bets } = useEVBets();
  return bets.find((bet) => bet.additionalData?.ticker === ticker);
}

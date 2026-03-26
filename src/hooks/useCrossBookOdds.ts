"use client";

import { useQuery } from "@tanstack/react-query";
import { propProfessorApi, ppQueryKeys } from "@/lib/propprofessor-api";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import { CrossBookOdds } from "@/lib/propprofessor-types";

interface UseCrossBookOddsOptions {
  enabled?: boolean;
  refetchInterval?: number;
}

interface UseCrossBookOddsReturn {
  odds: Record<string, CrossBookOdds>;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  refetch: () => void;
  lastUpdated: string | null;
}

/**
 * Hook for fetching cross-book odds for multiple tickers.
 *
 * Features:
 * - Polls at configured interval (default 5s)
 * - Pauses polling when tab is not visible
 */
export function useCrossBookOdds(
  tickers: string[],
  options: UseCrossBookOddsOptions = {}
): UseCrossBookOddsReturn {
  const { enabled = true, refetchInterval = 5000 } = options;
  const isPageVisible = usePageVisibility();

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ppQueryKeys.crossBookOdds(tickers),
    queryFn: () => propProfessorApi.crossBookOdds.get(tickers),
    enabled: enabled && tickers.length > 0 && isPageVisible,
    refetchInterval: isPageVisible ? refetchInterval : false,
    staleTime: 1000, // 1 second
    gcTime: 30000, // 30 seconds
    retry: 2,
    retryDelay: 1000,
  });

  return {
    odds: data?.odds || {},
    isLoading,
    isFetching,
    error: error as Error | null,
    refetch,
    lastUpdated: data?.timestamp || null,
  };
}

interface UseSingleCrossBookOddsReturn {
  odds: CrossBookOdds | null;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Hook for fetching cross-book odds for a single ticker.
 */
export function useSingleCrossBookOdds(
  ticker: string,
  options: UseCrossBookOddsOptions = {}
): UseSingleCrossBookOddsReturn {
  const { enabled = true, refetchInterval = 5000 } = options;
  const isPageVisible = usePageVisibility();

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ppQueryKeys.crossBookOddsOne(ticker),
    queryFn: () => propProfessorApi.crossBookOdds.getOne(ticker),
    enabled: enabled && Boolean(ticker) && isPageVisible,
    refetchInterval: isPageVisible ? refetchInterval : false,
    staleTime: 1000,
    gcTime: 30000,
    retry: 2,
  });

  return {
    odds: data?.odds || null,
    isLoading,
    isFetching,
    error: error as Error | null,
    refetch,
  };
}

/**
 * Utility to format cross-book odds for display.
 */
export function formatCrossBookOdds(odds: CrossBookOdds | null | undefined): {
  pinnacleYes: string;
  pinnacleNo: string;
  bookmakerYes: string;
  bookmakerNo: string;
} {
  const formatOdds = (value: number | undefined): string => {
    if (value === undefined) return "N/A";
    return value > 0 ? `+${value}` : String(value);
  };

  return {
    pinnacleYes: formatOdds(odds?.pinnacle?.yes),
    pinnacleNo: formatOdds(odds?.pinnacle?.no),
    bookmakerYes: formatOdds(odds?.bookmaker?.yes),
    bookmakerNo: formatOdds(odds?.bookmaker?.no),
  };
}

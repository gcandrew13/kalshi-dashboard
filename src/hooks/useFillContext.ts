"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { propProfessorApi, ppQueryKeys } from "@/lib/propprofessor-api";
import { FillContext } from "@/lib/propprofessor-types";

interface UseFillContextOptions {
  enabled?: boolean;
}

interface UseFillContextReturn {
  context: FillContext | null;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Hook for fetching fill context data for a specific fill.
 */
export function useFillContext(
  fillId: string,
  accountId?: string,
  options: UseFillContextOptions = {}
): UseFillContextReturn {
  const { enabled = true } = options;

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ppQueryKeys.fillContext(fillId),
    queryFn: () => propProfessorApi.fillContext.get(fillId, accountId),
    enabled: enabled && Boolean(fillId),
    staleTime: 60000, // 1 minute - context data doesn't change often
    gcTime: 300000, // 5 minutes
    retry: false, // Don't retry 404s
  });

  return {
    context: data?.context || null,
    isLoading,
    isFetching,
    error: error as Error | null,
    refetch,
  };
}

interface UseFillContextTriggerReturn {
  trigger: (
    fillId: string,
    accountId: string | undefined,
    ticker: string,
    fillTimestamp: string,
    fillPrice: number,
    fillSide: string,
    fillAction: string
  ) => Promise<void>;
  isPending: boolean;
  error: Error | null;
}

/**
 * Hook for triggering fill context data collection.
 */
export function useFillContextTrigger(): UseFillContextTriggerReturn {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      fillId,
      accountId,
      ticker,
      fillTimestamp,
      fillPrice,
      fillSide,
      fillAction,
    }: {
      fillId: string;
      accountId?: string;
      ticker: string;
      fillTimestamp: string;
      fillPrice: number;
      fillSide: string;
      fillAction: string;
    }) => {
      return propProfessorApi.fillContext.trigger(
        fillId,
        accountId,
        ticker,
        fillTimestamp,
        fillPrice,
        fillSide,
        fillAction
      );
    },
    onSuccess: (_, variables) => {
      // Invalidate the fill context query to refetch
      queryClient.invalidateQueries({
        queryKey: ppQueryKeys.fillContext(variables.fillId),
      });
    },
  });

  const trigger = async (
    fillId: string,
    accountId: string | undefined,
    ticker: string,
    fillTimestamp: string,
    fillPrice: number,
    fillSide: string,
    fillAction: string
  ) => {
    await mutation.mutateAsync({
      fillId,
      accountId,
      ticker,
      fillTimestamp,
      fillPrice,
      fillSide,
      fillAction,
    });
  };

  return {
    trigger,
    isPending: mutation.isPending,
    error: mutation.error as Error | null,
  };
}

interface UseFillContextsReturn {
  contexts: FillContext[];
  total: number;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Hook for listing fill contexts.
 */
export function useFillContexts(
  params?: { account_id?: string; ticker?: string; limit?: number; offset?: number },
  options: UseFillContextOptions = {}
): UseFillContextsReturn {
  const { enabled = true } = options;

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ppQueryKeys.fillContexts(params),
    queryFn: () => propProfessorApi.fillContext.list(params),
    enabled,
    staleTime: 30000, // 30 seconds
    gcTime: 120000, // 2 minutes
  });

  return {
    contexts: data?.contexts || [],
    total: data?.total || 0,
    isLoading,
    isFetching,
    error: error as Error | null,
    refetch,
  };
}

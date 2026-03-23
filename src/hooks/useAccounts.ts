"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { api, queryKeys } from "@/lib/api";
import { useAccountStore } from "@/stores/accountStore";

/**
 * Hook to fetch and manage available Kalshi accounts.
 * Automatically syncs fetched accounts to the account store.
 */
export function useAccounts() {
  const { setAccounts, setLoading, setError } = useAccountStore();

  const query = useQuery({
    queryKey: queryKeys.accounts,
    queryFn: api.accounts.list,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  // Sync accounts to store when data changes
  useEffect(() => {
    if (query.data) {
      setAccounts(query.data.accounts, query.data.default_account_id);
    }
  }, [query.data, setAccounts]);

  // Sync loading state
  useEffect(() => {
    setLoading(query.isLoading);
  }, [query.isLoading, setLoading]);

  // Sync error state
  useEffect(() => {
    if (query.error) {
      setError(query.error instanceof Error ? query.error.message : "Failed to load accounts");
    } else {
      setError(null);
    }
  }, [query.error, setError]);

  return {
    accounts: query.data?.accounts || [],
    defaultAccountId: query.data?.default_account_id,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

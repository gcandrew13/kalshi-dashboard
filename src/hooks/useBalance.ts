"use client";

import { useQueries } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import { Balance } from "@/lib/kalshi-types";
import { useAccountStore, useIsMultiAccountMode } from "@/stores/accountStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { usePageVisibility } from "./usePageVisibility";
import { useMemo } from "react";

export function useBalance() {
  const { accounts, selectedAccountIds } = useAccountStore();
  const isMultiAccount = useIsMultiAccountMode();
  const wsConnected = useDashboardStore((s) => s.wsConnected);
  const isVisible = usePageVisibility();

  // Adaptive polling
  const getRefetchInterval = () => {
    if (!isVisible) return false;
    if (wsConnected) return 60000; // 1 min backup when WS active
    return 30000; // 30s fallback when WS down
  };

  // Determine which accounts to fetch
  const accountsToFetch = useMemo(() => {
    if (!isMultiAccount || selectedAccountIds.length === 0) {
      return [undefined];
    }
    return selectedAccountIds;
  }, [isMultiAccount, selectedAccountIds]);

  // Fetch balance for each selected account
  const queries = useQueries({
    queries: accountsToFetch.map((accountId) => ({
      queryKey: queryKeys.balance(accountId),
      queryFn: () => api.portfolio.balance({ account_id: accountId }),
      refetchInterval: getRefetchInterval(),
      refetchIntervalInBackground: false,
    })),
  });

  // Combine balances from all accounts
  const balances = useMemo(() => {
    const result: (Balance & { account_id?: string; name?: string; color?: string })[] = [];
    queries.forEach((q, idx) => {
      if (q.data?.balance) {
        const accountId = accountsToFetch[idx];
        const account = accounts.find((a) => a.account_id === accountId);
        result.push({
          ...q.data.balance,
          account_id: accountId,
          name: account?.name,
          color: account?.color,
        });
      }
    });
    return result;
  }, [queries, accountsToFetch, accounts]);

  // Aggregate totals
  const totals = useMemo(() => {
    return balances.reduce(
      (acc, b) => ({
        balance: acc.balance + b.balance,
        available_balance: acc.available_balance + b.available_balance,
        portfolio_value: acc.portfolio_value + b.portfolio_value,
      }),
      { balance: 0, available_balance: 0, portfolio_value: 0 }
    );
  }, [balances]);

  // Derive loading and error states
  const isLoading = queries.some((q) => q.isLoading);
  const isFetching = queries.some((q) => q.isFetching);
  const error = queries.find((q) => q.error)?.error;

  // Refetch all queries
  const refetch = () => {
    queries.forEach((q) => q.refetch());
  };

  return {
    isLoading,
    isFetching,
    error,
    refetch,
    balances,
    totals,
  };
}

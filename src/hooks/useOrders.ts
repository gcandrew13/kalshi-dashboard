"use client";

import { useQueries, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/lib/api";
import { Order } from "@/lib/kalshi-types";
import { useFilterStore } from "@/stores/filterStore";
import { useAccountStore, useIsMultiAccountMode } from "@/stores/accountStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { usePageVisibility } from "./usePageVisibility";
import { useMemo } from "react";

export function useOrders() {
  const { orderStatus, orderSearchQuery } = useFilterStore();
  const { selectedAccountIds } = useAccountStore();
  const isMultiAccount = useIsMultiAccountMode();
  const queryClient = useQueryClient();
  const wsConnected = useDashboardStore((s) => s.wsConnected);
  const isVisible = usePageVisibility();

  // Adaptive polling: stop when hidden, slow when WS connected
  const getRefetchInterval = () => {
    if (!isVisible) return false;        // Stop when tab hidden
    if (wsConnected) return 120000;      // 2 min backup when WS active
    return 30000;                         // 30s fallback when WS down
  };

  const statusParam = orderStatus === "all" ? undefined : orderStatus;

  // Determine which accounts to fetch
  const accountsToFetch = useMemo(() => {
    if (!isMultiAccount || selectedAccountIds.length === 0) {
      return [undefined];
    }
    return selectedAccountIds;
  }, [isMultiAccount, selectedAccountIds]);

  // Fetch orders for each selected account
  const queries = useQueries({
    queries: accountsToFetch.map((accountId) => ({
      queryKey: queryKeys.orders({ account_id: accountId, status: statusParam, limit: 100 }),
      queryFn: () =>
        api.portfolio.orders({ account_id: accountId, status: statusParam, limit: 100 }),
      refetchInterval: getRefetchInterval(),
      refetchIntervalInBackground: false,
    })),
  });

  // Combine orders from all accounts
  const allOrders = useMemo(() => {
    const orders: Order[] = [];
    queries.forEach((q) => {
      if (q.data?.orders) {
        orders.push(...q.data.orders);
      }
    });
    return orders;
  }, [queries]);

  // Derive loading and error states
  const isLoading = queries.some((q) => q.isLoading);
  const isFetching = queries.some((q) => q.isFetching);
  const error = queries.find((q) => q.error)?.error;

  const filteredOrders = useMemo(() => {
    let orders = allOrders;

    // Filter by selected accounts in multi-account mode
    if (isMultiAccount && selectedAccountIds.length > 0) {
      orders = orders.filter(
        (o) => o.account_id && selectedAccountIds.includes(o.account_id)
      );
    }

    // Filter by search query
    if (orderSearchQuery) {
      const q = orderSearchQuery.toLowerCase();
      orders = orders.filter(
        (o) =>
          o.ticker.toLowerCase().includes(q) ||
          o.market_title.toLowerCase().includes(q) ||
          o.order_id.toLowerCase().includes(q)
      );
    }

    return orders;
  }, [allOrders, isMultiAccount, selectedAccountIds, orderSearchQuery]);

  const cancelOrder = useMutation({
    mutationFn: ({ orderId, accountId }: { orderId: string; accountId?: string }) =>
      api.portfolio.cancelOrder(orderId, { account_id: accountId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kalshi", "orders"] });
    },
  });

  // Refetch all queries
  const refetch = () => {
    queries.forEach((q) => q.refetch());
  };

  return {
    isLoading,
    isFetching,
    error,
    refetch,
    orders: filteredOrders,
    cancelOrder,
  };
}

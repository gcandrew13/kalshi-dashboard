"use client";

import { useEffect, useCallback, useRef } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAccountStore } from "@/stores/accountStore";
import { usePageVisibility } from "./usePageVisibility";

interface UseSyncOptions {
  // Enable sync on mount
  syncOnMount?: boolean;
  // Enable sync when tab becomes visible
  syncOnVisibility?: boolean;
  // Sync interval in milliseconds (0 = disabled)
  syncIntervalMs?: number;
  // Data types to sync
  types?: ("fills" | "positions" | "orders" | "all")[];
}

const DEFAULT_OPTIONS: UseSyncOptions = {
  syncOnMount: true,
  syncOnVisibility: true,
  syncIntervalMs: 5 * 60 * 1000, // 5 minutes
  types: ["all"],
};

/**
 * Hook to manage data synchronization from Kalshi API to Supabase.
 *
 * Triggers sync operations based on:
 * - Initial mount
 * - Tab visibility changes
 * - Periodic intervals
 * - Manual triggers
 */
export function useDataSync(options: UseSyncOptions = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const queryClient = useQueryClient();
  const isVisible = usePageVisibility();
  const { isInitialized } = useAccountStore();
  const lastSyncRef = useRef<number>(0);

  // Check if sync is available
  const { data: syncStatus } = useQuery({
    queryKey: ["kalshi", "sync", "status"],
    queryFn: api.sync.status,
    staleTime: 60 * 1000, // 1 minute
    retry: false,
  });

  const isSyncAvailable = syncStatus?.sync_available ?? false;

  // Sync mutation
  const syncMutation = useMutation({
    mutationFn: async (types: ("fills" | "positions" | "orders" | "all")[]) => {
      const results = [];

      for (const type of types) {
        if (type === "all") {
          const result = await api.sync.all();
          results.push(...result.results);
        } else if (type === "fills") {
          const result = await api.sync.fills();
          results.push(...result.results);
        } else if (type === "positions") {
          const result = await api.sync.positions();
          results.push(...result.results);
        } else if (type === "orders") {
          const result = await api.sync.orders();
          results.push(...result.results);
        }
      }

      return results;
    },
    onSuccess: (results) => {
      lastSyncRef.current = Date.now();

      // Invalidate relevant queries to refetch fresh data
      const syncedTypes = new Set(results.map((r) => r.data_type));

      if (syncedTypes.has("fills")) {
        queryClient.invalidateQueries({ queryKey: ["kalshi", "fills"] });
      }
      if (syncedTypes.has("positions")) {
        queryClient.invalidateQueries({ queryKey: ["kalshi", "positions"] });
      }
      if (syncedTypes.has("orders")) {
        queryClient.invalidateQueries({ queryKey: ["kalshi", "orders"] });
      }
      if (syncedTypes.has("analytics")) {
        queryClient.invalidateQueries({ queryKey: ["kalshi", "analytics"] });
      }
    },
  });

  // Trigger sync function
  const triggerSync = useCallback(
    (types?: ("fills" | "positions" | "orders" | "all")[]) => {
      if (!isSyncAvailable || syncMutation.isPending) {
        return;
      }

      const syncTypes = types || opts.types || ["all"];
      syncMutation.mutate(syncTypes);
    },
    [isSyncAvailable, syncMutation, opts.types]
  );

  // Sync on mount
  useEffect(() => {
    if (opts.syncOnMount && isInitialized && isSyncAvailable) {
      triggerSync();
    }
  }, [opts.syncOnMount, isInitialized, isSyncAvailable]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync on tab visibility
  useEffect(() => {
    if (opts.syncOnVisibility && isVisible && isInitialized && isSyncAvailable) {
      // Only sync if it's been more than 30 seconds since last sync
      const timeSinceLastSync = Date.now() - lastSyncRef.current;
      if (timeSinceLastSync > 30 * 1000) {
        triggerSync(["positions"]); // Just sync positions on tab focus
      }
    }
  }, [isVisible, opts.syncOnVisibility, isInitialized, isSyncAvailable]); // eslint-disable-line react-hooks/exhaustive-deps

  // Periodic sync
  useEffect(() => {
    if (!opts.syncIntervalMs || opts.syncIntervalMs <= 0 || !isSyncAvailable) {
      return;
    }

    const intervalId = setInterval(() => {
      if (isVisible && isInitialized) {
        triggerSync();
      }
    }, opts.syncIntervalMs);

    return () => clearInterval(intervalId);
  }, [opts.syncIntervalMs, isVisible, isInitialized, isSyncAvailable, triggerSync]);

  return {
    triggerSync,
    isSyncing: syncMutation.isPending,
    lastSyncTime: lastSyncRef.current ? new Date(lastSyncRef.current) : null,
    syncError: syncMutation.error,
    isSyncAvailable,
    lastSyncResults: syncMutation.data,
  };
}

/**
 * Hook to trigger sync on WebSocket fill events.
 *
 * Call this when receiving a fill event from WebSocket to update the database.
 */
export function useFillSyncTrigger() {
  const { triggerSync, isSyncAvailable } = useDataSync({
    syncOnMount: false,
    syncOnVisibility: false,
    syncIntervalMs: 0,
  });

  const syncFill = useCallback(() => {
    if (isSyncAvailable) {
      triggerSync(["fills"]);
    }
  }, [triggerSync, isSyncAvailable]);

  return { syncFill };
}

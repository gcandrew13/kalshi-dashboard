"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { api, queryKeys } from "@/lib/api";
import { useAccountStore } from "@/stores/accountStore";
import { useKalshiWebSocket } from "@/hooks/useKalshiWebSocket";

// Create a client
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
        refetchOnWindowFocus: true,
        retry: 2,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  if (typeof window === "undefined") {
    // Server: always make a new query client
    return makeQueryClient();
  } else {
    // Browser: make a new query client if we don't already have one
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

// Loading screen component
function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-noir-950"
    >
      {/* Grain texture overlay */}
      <div className="grain-texture" />

      {/* Animated K logo */}
      <div className="relative flex flex-col items-center gap-6">
        {/* Glow effect */}
        <div className="absolute inset-0 blur-3xl opacity-30">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-copper-400 to-copper-600" />
        </div>

        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative"
        >
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-copper-500"
          >
            <motion.path
              d="M20 12V52M20 32L44 12M20 32L44 52"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
            />
          </svg>
        </motion.div>

        {/* Loading text */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="flex flex-col items-center gap-2"
        >
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-copper-400">
            Loading
          </span>
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-copper-500"
                animate={{
                  opacity: [0.3, 1, 0.3],
                  scale: [0.8, 1, 0.8],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

// WebSocket initializer - connects to Kalshi WebSocket on mount
function WebSocketInitializer() {
  useKalshiWebSocket();
  return null;
}

// Account initializer - loads accounts before rendering children
function AccountInitializer({ children }: { children: React.ReactNode }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.accounts,
    queryFn: api.accounts.list,
    staleTime: 5 * 60 * 1000,
    retry: 3,
  });

  const setAccounts = useAccountStore((s) => s.setAccounts);
  const setLoading = useAccountStore((s) => s.setLoading);
  const setError = useAccountStore((s) => s.setError);
  const isInitialized = useAccountStore((s) => s.isInitialized);

  React.useEffect(() => {
    if (data?.accounts) {
      setAccounts(data.accounts, data.default_account_id);
    }
  }, [data, setAccounts]);

  React.useEffect(() => {
    setLoading(isLoading);
  }, [isLoading, setLoading]);

  React.useEffect(() => {
    if (isError) {
      setError("Failed to load accounts. Check API connection.");
    }
  }, [isError, setError]);

  // Show loading until accounts initialized
  if (!isInitialized && isLoading) {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <AccountInitializer>
        <WebSocketInitializer />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {children}
        </motion.div>
      </AccountInitializer>
    </QueryClientProvider>
  );
}

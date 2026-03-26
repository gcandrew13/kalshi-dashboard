"use client";

import { useEffect, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { propProfessorApi } from "@/lib/propprofessor-api";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useWebSocketStore } from "@/stores/websocketStore";
import { WSMessage, Fill, Order, FillsResponse, OrdersResponse } from "@/lib/kalshi-types";

const HEARTBEAT_INTERVAL = 10000; // 10 seconds
const RECONNECT_BASE_DELAY = 1000;
const RECONNECT_MAX_DELAY = 30000;

/**
 * Helper to convert dollar strings to cents.
 * Kalshi WebSocket sends prices as dollar strings like "0.52" for 52 cents.
 */
function toCents(value: string | number | undefined): number {
  if (value === undefined || value === null) return 0;
  if (typeof value === "number") {
    return value <= 1 ? Math.round(value * 100) : Math.round(value);
  }
  const num = parseFloat(value);
  if (isNaN(num)) return 0;
  return num <= 1 ? Math.round(num * 100) : Math.round(num);
}

export function useKalshiWebSocket() {
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);
  const heartbeatRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const positionInvalidateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const balanceInvalidateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { setWsConnected, setLastUpdate } = useDashboardStore();
  const {
    status,
    setStatus,
    setSocket,
    reconnectAttempts,
    maxReconnectAttempts,
    incrementReconnectAttempts,
    resetReconnectAttempts,
    addSubscription,
    clearSubscriptions,
  } = useWebSocketStore();

  // Debounced position invalidation - batches rapid fills
  const invalidatePositionsDebounced = useCallback(() => {
    if (positionInvalidateTimeoutRef.current) {
      clearTimeout(positionInvalidateTimeoutRef.current);
    }
    positionInvalidateTimeoutRef.current = setTimeout(() => {
      queryClient.invalidateQueries({
        queryKey: ["kalshi", "positions"],
        refetchType: "active",
      });
    }, 500);
  }, [queryClient]);

  // Debounced balance invalidation - batches rapid fills
  const invalidateBalanceDebounced = useCallback(() => {
    if (balanceInvalidateTimeoutRef.current) {
      clearTimeout(balanceInvalidateTimeoutRef.current);
    }
    balanceInvalidateTimeoutRef.current = setTimeout(() => {
      queryClient.invalidateQueries({
        queryKey: ["kalshi", "balance"],
        refetchType: "active",
      });
    }, 500);
  }, [queryClient]);

  const subscribe = useCallback((channel: string) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return;

    const message: WSMessage = {
      type: "subscribe",
      channel,
      id: Date.now(),
    };

    wsRef.current.send(JSON.stringify(message));
    addSubscription(channel);
  }, [addSubscription]);

  const handleMessage = useCallback(
    (message: WSMessage) => {
      setLastUpdate(Date.now());

      if (message.type === "pong") {
        return;
      }

      if (message.type === "message" && message.msg) {
        const payload = message.msg;

        switch (payload.type) {
          case "fill": {
            const fill = payload.data as Fill;

            // Optimistically update fills cache - NO network request
            // Update all fills queries that match the pattern
            queryClient.setQueriesData<FillsResponse>(
              { queryKey: ["kalshi", "fills"] },
              (old) => {
                if (!old) return old;
                // Add fill to the front, avoiding duplicates
                const exists = old.fills.some((f) => f.fill_id === fill.fill_id);
                if (exists) return old;
                return { ...old, fills: [fill, ...old.fills] };
              }
            );

            // Debounced invalidation for positions and balance
            // Batches rapid fills to avoid multiple refetches
            invalidatePositionsDebounced();
            invalidateBalanceDebounced();

            // Trigger PropProfessor fill context fetch for edge retention analysis
            propProfessorApi.fillContext.trigger(
              fill.fill_id,
              fill.account_id,
              fill.ticker,
              fill.created_time,
              fill.price,
              fill.side,
              fill.action
            ).catch((err) => {
              // Silently ignore errors - fill context is optional
              console.debug("[PP] Fill context trigger failed:", err.message);
            });

            break;
          }

          case "order_update": {
            const order = payload.data as Order;

            // Optimistically update orders cache
            queryClient.setQueriesData<OrdersResponse>(
              { queryKey: ["kalshi", "orders"] },
              (old) => {
                if (!old) return old;

                // If order is filled or canceled, remove it from active orders
                if (order.status === "filled" || order.status === "canceled") {
                  return {
                    ...old,
                    orders: old.orders.filter((o) => o.order_id !== order.order_id),
                  };
                }

                // Otherwise update or add the order
                const idx = old.orders.findIndex((o) => o.order_id === order.order_id);
                if (idx >= 0) {
                  const updated = [...old.orders];
                  updated[idx] = order;
                  return { ...old, orders: updated };
                }

                // New order - add to list
                return { ...old, orders: [...old.orders, order] };
              }
            );
            break;
          }

          case "position_update":
            // Can't optimistically update positions from partial data
            // Use debounced invalidation to batch rapid updates
            invalidatePositionsDebounced();
            break;

          case "ticker": {
            // Update price cache with real-time ticker data (NOT persisted to DB)
            const tickerData = payload.data as {
              ticker?: string;
              yes_bid?: string | number;
              yes_ask?: string | number;
              yes_bid_dollars?: string;
              yes_ask_dollars?: string;
              no_bid?: string | number;
              no_ask?: string | number;
              no_bid_dollars?: string;
              no_ask_dollars?: string;
              last_price?: string | number;
              last_price_dollars?: string;
            };

            if (tickerData?.ticker) {
              useWebSocketStore.getState().updatePrice(tickerData.ticker, {
                yes_bid: toCents(tickerData.yes_bid ?? tickerData.yes_bid_dollars),
                yes_ask: toCents(tickerData.yes_ask ?? tickerData.yes_ask_dollars),
                no_bid: toCents(tickerData.no_bid ?? tickerData.no_bid_dollars),
                no_ask: toCents(tickerData.no_ask ?? tickerData.no_ask_dollars),
                last_price: toCents(tickerData.last_price ?? tickerData.last_price_dollars),
              });
            }
            break;
          }
        }
      }
    },
    [queryClient, setLastUpdate, invalidatePositionsDebounced, invalidateBalanceDebounced]
  );

  const startHeartbeat = useCallback(() => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
    }
    heartbeatRef.current = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "ping" }));
      }
    }, HEARTBEAT_INTERVAL);
  }, []);

  const stopHeartbeat = useCallback(() => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setStatus("connecting");

    try {
      const ws = api.createWebSocket();
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("[WS] Connected");
        setStatus("connected");
        setWsConnected(true);
        resetReconnectAttempts();
        setSocket(ws);

        // Subscribe to channels
        subscribe("fill");
        subscribe("user_orders");

        // Start heartbeat
        startHeartbeat();
      };

      ws.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          handleMessage(message);
        } catch (err) {
          console.error("[WS] Failed to parse message:", err);
        }
      };

      ws.onerror = () => {
        // Silently handle connection errors - likely credentials not configured
        setStatus("error");
      };

      ws.onclose = (event) => {
        console.log("[WS] Disconnected:", event.code, event.reason);
        setStatus("disconnected");
        setWsConnected(false);
        setSocket(null);
        stopHeartbeat();
        clearSubscriptions();

        // Attempt reconnection
        if (reconnectAttempts < maxReconnectAttempts) {
          const delay = Math.min(
            RECONNECT_BASE_DELAY * Math.pow(2, reconnectAttempts),
            RECONNECT_MAX_DELAY
          );
          console.log(`[WS] Reconnecting in ${delay}ms...`);
          incrementReconnectAttempts();
          reconnectTimeoutRef.current = setTimeout(connect, delay);
        }
      };
    } catch (err) {
      console.error("[WS] Failed to connect:", err);
      setStatus("error");
    }
  }, [
    reconnectAttempts,
    maxReconnectAttempts,
    setStatus,
    setWsConnected,
    resetReconnectAttempts,
    setSocket,
    subscribe,
    startHeartbeat,
    handleMessage,
    stopHeartbeat,
    clearSubscriptions,
    incrementReconnectAttempts,
  ]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (positionInvalidateTimeoutRef.current) {
      clearTimeout(positionInvalidateTimeoutRef.current);
    }
    if (balanceInvalidateTimeoutRef.current) {
      clearTimeout(balanceInvalidateTimeoutRef.current);
    }
    stopHeartbeat();

    if (wsRef.current) {
      wsRef.current.close(1000, "User disconnect");
      wsRef.current = null;
    }

    setStatus("disconnected");
    setWsConnected(false);
    setSocket(null);
  }, [setStatus, setWsConnected, setSocket, stopHeartbeat]);

  // Connect on mount (only if API is configured)
  useEffect(() => {
    // Delay connection to avoid blocking initial render
    const timer = setTimeout(() => {
      connect();
    }, 1000);

    return () => {
      clearTimeout(timer);
      disconnect();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Subscribe to ticker channel for real-time price updates
  const subscribeToTicker = useCallback((ticker: string) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return;

    const channel = `ticker:${ticker}`;
    const { subscribedChannels } = useWebSocketStore.getState();

    // Avoid duplicate subscriptions
    if (subscribedChannels.has(channel)) return;

    const message: WSMessage = {
      type: "subscribe",
      channel,
      id: Date.now(),
    };

    wsRef.current.send(JSON.stringify(message));
    addSubscription(channel);
  }, [addSubscription]);

  // Subscribe to multiple tickers at once (useful for positions)
  const subscribeToTickers = useCallback((tickers: string[]) => {
    for (const ticker of tickers) {
      subscribeToTicker(ticker);
    }
  }, [subscribeToTicker]);

  return {
    status,
    connect,
    disconnect,
    subscribe,
    subscribeToTicker,
    subscribeToTickers,
    isConnected: status === "connected",
  };
}

/**
 * Subscribe to a ticker channel from outside the hook.
 * Useful for components that need to subscribe to tickers without using the full hook.
 */
export function subscribeToTickerGlobal(ticker: string) {
  const ws = useWebSocketStore.getState().socket;
  const { subscribedChannels, addSubscription } = useWebSocketStore.getState();

  if (ws?.readyState !== WebSocket.OPEN) return;

  const channel = `ticker:${ticker}`;
  if (subscribedChannels.has(channel)) return;

  const message = {
    type: "subscribe",
    channel,
    id: Date.now(),
  };

  ws.send(JSON.stringify(message));
  addSubscription(channel);
}

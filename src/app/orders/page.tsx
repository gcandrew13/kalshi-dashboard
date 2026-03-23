"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useOrders } from "@/hooks/useOrders";
import { formatCurrency, formatDate } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

export default function OrdersPage() {
  const { orders: allOrders, isLoading, error } = useOrders();
  const [filter, setFilter] = React.useState<"all" | "open" | "filled" | "canceled">("all");

  const orders = React.useMemo(() => {
    if (filter === "all") return allOrders;
    return allOrders.filter((o) => o.status === filter);
  }, [allOrders, filter]);

  // Calculate stats
  const stats = React.useMemo(() => {
    return {
      total: allOrders.length,
      open: allOrders.filter((o) => o.status === "open").length,
      filled: allOrders.filter((o) => o.status === "filled").length,
      canceled: allOrders.filter((o) => o.status === "canceled").length,
    };
  }, [allOrders]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="p-6 text-center">
          <p className="text-loss-400">Failed to load orders</p>
          <p className="text-sm text-noir-500 mt-2">{String(error)}</p>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Page header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-serif text-noir-100">Orders</h1>
          <p className="text-sm text-noir-500 mt-0.5">
            {stats.total} total · {stats.open} open
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-noir-800/50 border border-noir-700/50">
          {(["all", "open", "filled", "canceled"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-md",
                "transition-all duration-200",
                filter === f
                  ? "bg-copper-500/20 text-copper-400"
                  : "text-noir-400 hover:text-noir-200"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Orders list */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="h-6 w-14 bg-noir-700 rounded" />
                <div className="flex-1">
                  <div className="h-4 w-48 bg-noir-700 rounded mb-2" />
                  <div className="h-3 w-32 bg-noir-800 rounded" />
                </div>
                <div className="h-7 w-16 bg-noir-700 rounded" />
              </div>
            </Card>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-noir-500">No orders found</p>
        </Card>
      ) : (
        <motion.div variants={containerVariants} className="space-y-2">
          {orders.map((order) => (
            <motion.div key={order.order_id} variants={itemVariants}>
              <Card
                variant="interactive"
                className="p-4 hover:border-copper-500/30"
              >
                <div className="flex items-center gap-4">
                  {/* Side badge */}
                  <Badge
                    variant={order.side === "yes" ? "yes" : "no"}
                    className="w-12 justify-center"
                  >
                    {order.side?.toUpperCase()}
                  </Badge>

                  {/* Order details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-noir-200 truncate">
                        {order.market_title || order.ticker}
                      </span>
                      <Badge
                        variant={
                          order.status === "open"
                            ? "copper"
                            : order.status === "filled"
                            ? "profit"
                            : "neutral"
                        }
                        size="sm"
                      >
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-noir-500 font-mono">
                        {order.action} {order.original_count} @ {order.yes_price || order.no_price}¢
                      </span>
                      <span className="text-xs text-noir-600">·</span>
                      <span className="text-xs text-noir-500 font-mono">
                        Filled: {order.filled_count}/{order.original_count}
                      </span>
                      {order.created_time && (
                        <>
                          <span className="text-xs text-noir-600">·</span>
                          <span className="text-xs text-noir-500">
                            {formatDate(order.created_time)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {order.status === "open" && (
                    <Button variant="destructive" size="sm">
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

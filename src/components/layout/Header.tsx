"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { StatusDot } from "@/components/ui/StatusDot";
import { useAccountStore } from "@/stores/accountStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useBalance } from "@/hooks/useBalance";
import { useAccounts } from "@/hooks/useAccounts";
import { formatCurrency } from "@/lib/utils";

// Account selector component
function AccountSelector() {
  const { selectedAccountIds, toggleAccount, selectAllAccounts, clearAccountSelection } = useAccountStore();
  const { accounts } = useAccounts();
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedCount = selectedAccountIds.length;
  const allSelected = selectedCount === accounts.length && accounts.length > 0;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-lg",
          "bg-noir-800/60 hover:bg-noir-800",
          "border border-noir-700 hover:border-copper-500/50",
          "transition-all duration-200",
          "text-sm text-noir-200"
        )}
      >
        {/* Account dots */}
        <div className="flex -space-x-1">
          {accounts.slice(0, 3).map((acc) => (
            <div
              key={acc.account_id}
              className={cn(
                "w-2.5 h-2.5 rounded-full border-2 border-noir-800",
                selectedAccountIds.includes(acc.account_id) ? "opacity-100" : "opacity-30"
              )}
              style={{ backgroundColor: acc.color }}
            />
          ))}
        </div>

        <span className="font-mono text-xs">
          {allSelected ? "All" : `${selectedCount}`}
        </span>

        {/* Chevron */}
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          className={cn(
            "transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        >
          <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className={cn(
            "absolute right-0 top-full mt-2 z-50",
            "w-52 p-2 rounded-xl",
            "bg-noir-900/98 backdrop-blur-xl",
            "border border-noir-700",
            "shadow-2xl shadow-noir-950/60"
          )}
        >
          {/* Select all */}
          <button
            onClick={() => allSelected ? clearAccountSelection() : selectAllAccounts()}
            className={cn(
              "w-full flex items-center gap-2 px-3 py-2 rounded-lg",
              "text-sm text-noir-300 hover:text-noir-100",
              "hover:bg-noir-800/50",
              "transition-colors duration-150"
            )}
          >
            <div className={cn(
              "w-4 h-4 rounded border flex items-center justify-center",
              allSelected ? "bg-copper-500 border-copper-500" : "border-noir-600"
            )}>
              {allSelected && (
                <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3 text-noir-950">
                  <path d="M4 8L7 11L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
            </div>
            <span>Select All</span>
          </button>

          <div className="h-px bg-noir-700 my-2" />

          {/* Account list */}
          {accounts.map((account) => {
            const isSelected = selectedAccountIds.includes(account.account_id);
            return (
              <button
                key={account.account_id}
                onClick={() => toggleAccount(account.account_id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg",
                  "text-sm",
                  isSelected ? "text-noir-100" : "text-noir-400",
                  "hover:bg-noir-800/50",
                  "transition-colors duration-150"
                )}
              >
                <div
                  className={cn(
                    "w-2.5 h-2.5 rounded-full transition-opacity",
                    isSelected ? "opacity-100" : "opacity-40"
                  )}
                  style={{ backgroundColor: account.color }}
                />
                <span className="flex-1 text-left truncate">{account.name}</span>
                {isSelected && (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-copper-400 flex-shrink-0">
                    <path d="M4 8L7 11L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

// Portfolio summary display
function PortfolioSummary() {
  const { totals, isLoading } = useBalance();

  const totalEquity = totals.balance + totals.portfolio_value;
  const portfolioValue = totals.portfolio_value;

  if (isLoading) {
    return (
      <div className="flex items-center gap-6">
        <div className="animate-pulse">
          <div className="h-3 w-16 bg-noir-700 rounded mb-1.5" />
          <div className="h-6 w-28 bg-noir-700 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6 lg:gap-8">
      {/* Total Equity */}
      <div className="flex flex-col">
        <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-noir-500">
          Total Equity
        </span>
        <span className="text-lg font-mono font-medium text-noir-100 tabular-nums">
          {formatCurrency(totalEquity)}
        </span>
      </div>

      {/* Divider */}
      <div className="h-8 w-px bg-gradient-to-b from-transparent via-noir-600 to-transparent" />

      {/* Portfolio Value */}
      <div className="flex flex-col">
        <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-noir-500">
          Portfolio
        </span>
        <span className="text-lg font-mono font-medium text-copper-400 tabular-nums">
          {formatCurrency(portfolioValue)}
        </span>
      </div>
    </div>
  );
}

export function Header() {
  const { wsConnected } = useDashboardStore();

  // Map websocket status to StatusDot status
  const connectionStatus = wsConnected ? "live" as const : "offline" as const;

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-40 h-16",
        "left-[72px]",
        "flex items-center justify-between px-6 lg:px-8",
        "bg-noir-950/90 backdrop-blur-xl",
        "border-b border-noir-800/80"
      )}
    >
      {/* Subtle top highlight */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-noir-700/50 to-transparent" />

      {/* Left: Portfolio summary */}
      <PortfolioSummary />

      {/* Right: Controls */}
      <div className="flex items-center gap-3">
        {/* Connection status */}
        <div className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-lg",
          "bg-noir-800/40 border border-noir-700/50"
        )}>
          <StatusDot status={connectionStatus} size="sm" />
          <span className="text-xs font-mono text-noir-400">
            {wsConnected ? "Live" : "Offline"}
          </span>
        </div>

        {/* Account selector */}
        <AccountSelector />
      </div>
    </header>
  );
}

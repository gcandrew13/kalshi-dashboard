"use client";

import { useEVSettingsStore } from "@/stores/evSettingsStore";
import { AVAILABLE_LEAGUES, AVAILABLE_MARKET_TYPES } from "@/lib/propprofessor-types";
import { cn } from "@/lib/utils";

interface EVBetFiltersProps {
  className?: string;
}

export function EVBetFilters({ className }: EVBetFiltersProps) {
  const {
    enabledLeagues,
    minEV,
    maxEV,
    minOdds,
    maxOdds,
    enabledMarketTypes,
    toggleLeague,
    setMinEV,
    setMaxEV,
    setMinOdds,
    setMaxOdds,
    toggleMarketType,
    resetToDefaults,
  } = useEVSettingsStore();

  return (
    <div className={cn("space-y-4", className)}>
      {/* Leagues */}
      <div>
        <label className="block text-xs font-medium text-noir-400 mb-2">Leagues</label>
        <div className="flex flex-wrap gap-1.5">
          {AVAILABLE_LEAGUES.map((league) => (
            <button
              key={league}
              onClick={() => toggleLeague(league)}
              className={cn(
                "px-2.5 py-1 rounded text-xs font-medium transition-all",
                enabledLeagues.includes(league)
                  ? "bg-copper-500/20 text-copper-400 border border-copper-500/30"
                  : "bg-noir-800/50 text-noir-400 border border-noir-700 hover:border-noir-600"
              )}
            >
              {league}
            </button>
          ))}
        </div>
      </div>

      {/* EV Range */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-noir-400 mb-1.5">Min EV %</label>
          <input
            type="number"
            value={minEV}
            onChange={(e) => setMinEV(parseFloat(e.target.value) || 0)}
            min={0}
            max={100}
            step={0.5}
            className={cn(
              "w-full px-3 py-1.5 rounded-md text-sm",
              "bg-noir-800/50 border border-noir-700",
              "text-noir-100 placeholder-noir-500",
              "focus:outline-none focus:border-copper-500/50"
            )}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-noir-400 mb-1.5">Max EV %</label>
          <input
            type="number"
            value={maxEV}
            onChange={(e) => setMaxEV(parseFloat(e.target.value) || 100)}
            min={0}
            max={100}
            step={0.5}
            className={cn(
              "w-full px-3 py-1.5 rounded-md text-sm",
              "bg-noir-800/50 border border-noir-700",
              "text-noir-100 placeholder-noir-500",
              "focus:outline-none focus:border-copper-500/50"
            )}
          />
        </div>
      </div>

      {/* Odds Range */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-noir-400 mb-1.5">Min Odds</label>
          <input
            type="number"
            value={minOdds}
            onChange={(e) => setMinOdds(parseInt(e.target.value) || -500)}
            step={10}
            className={cn(
              "w-full px-3 py-1.5 rounded-md text-sm",
              "bg-noir-800/50 border border-noir-700",
              "text-noir-100 placeholder-noir-500",
              "focus:outline-none focus:border-copper-500/50"
            )}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-noir-400 mb-1.5">Max Odds</label>
          <input
            type="number"
            value={maxOdds}
            onChange={(e) => setMaxOdds(parseInt(e.target.value) || 500)}
            step={10}
            className={cn(
              "w-full px-3 py-1.5 rounded-md text-sm",
              "bg-noir-800/50 border border-noir-700",
              "text-noir-100 placeholder-noir-500",
              "focus:outline-none focus:border-copper-500/50"
            )}
          />
        </div>
      </div>

      {/* Market Types */}
      <div>
        <label className="block text-xs font-medium text-noir-400 mb-2">Market Types</label>
        <div className="flex flex-wrap gap-1.5">
          {AVAILABLE_MARKET_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => toggleMarketType(type)}
              className={cn(
                "px-2.5 py-1 rounded text-xs font-medium transition-all capitalize",
                enabledMarketTypes.includes(type)
                  ? "bg-copper-500/20 text-copper-400 border border-copper-500/30"
                  : "bg-noir-800/50 text-noir-400 border border-noir-700 hover:border-noir-600"
              )}
            >
              {type.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Reset Button */}
      <div className="pt-2 border-t border-noir-800">
        <button
          onClick={resetToDefaults}
          className={cn(
            "w-full px-3 py-1.5 rounded-md text-xs font-medium transition-all",
            "bg-noir-800/50 text-noir-400 border border-noir-700",
            "hover:bg-noir-700/50 hover:text-noir-200"
          )}
        >
          Reset to Defaults
        </button>
      </div>
    </div>
  );
}

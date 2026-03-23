"use client";

import * as React from "react";
import { format, subDays, startOfYear } from "date-fns";
import { cn } from "@/lib/utils";

interface DateRangePickerProps {
  startDate: Date | null;
  endDate: Date | null;
  onDateChange: (start: Date | null, end: Date | null) => void;
  className?: string;
}

type PresetKey = "7d" | "30d" | "90d" | "ytd" | "all";

const PRESETS: { key: PresetKey; label: string }[] = [
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
  { key: "ytd", label: "YTD" },
  { key: "all", label: "All" },
];

export function DateRangePicker({
  startDate,
  endDate,
  onDateChange,
  className,
}: DateRangePickerProps) {
  const [activePreset, setActivePreset] = React.useState<PresetKey>("30d");

  // Handle preset selection
  const handlePresetClick = (preset: PresetKey) => {
    const now = new Date();
    let start: Date | null = null;
    const end: Date | null = now;

    switch (preset) {
      case "7d":
        start = subDays(now, 7);
        break;
      case "30d":
        start = subDays(now, 30);
        break;
      case "90d":
        start = subDays(now, 90);
        break;
      case "ytd":
        start = startOfYear(now);
        break;
      case "all":
        start = null; // No start date = all time
        break;
    }

    setActivePreset(preset);
    onDateChange(start, end);
  };

  // Handle manual date input
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const newStart = value ? new Date(value) : null;
    setActivePreset("all"); // Clear preset when manually editing
    onDateChange(newStart, endDate);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const newEnd = value ? new Date(value) : null;
    setActivePreset("all"); // Clear preset when manually editing
    onDateChange(startDate, newEnd);
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Preset buttons */}
      <div className="flex items-center gap-1 bg-noir-800 rounded-lg p-1">
        {PRESETS.map((preset) => (
          <button
            key={preset.key}
            onClick={() => handlePresetClick(preset.key)}
            className={cn(
              "px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-all duration-200",
              activePreset === preset.key
                ? "bg-copper-500/20 text-copper-400 border border-copper-500/30"
                : "text-noir-400 hover:text-noir-200 hover:bg-noir-700/50"
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Date inputs */}
      <div className="flex items-center gap-1.5 text-xs">
        <input
          type="date"
          value={startDate ? format(startDate, "yyyy-MM-dd") : ""}
          onChange={handleStartDateChange}
          className={cn(
            "bg-noir-800 border border-noir-600 rounded-md px-2 py-1",
            "text-noir-200 font-mono text-xs",
            "focus:outline-none focus:border-copper-500 focus:ring-1 focus:ring-copper-500/30",
            "hover:border-noir-500 transition-colors"
          )}
        />
        <span className="text-noir-500">to</span>
        <input
          type="date"
          value={endDate ? format(endDate, "yyyy-MM-dd") : ""}
          onChange={handleEndDateChange}
          className={cn(
            "bg-noir-800 border border-noir-600 rounded-md px-2 py-1",
            "text-noir-200 font-mono text-xs",
            "focus:outline-none focus:border-copper-500 focus:ring-1 focus:ring-copper-500/30",
            "hover:border-noir-500 transition-colors"
          )}
        />
      </div>
    </div>
  );
}

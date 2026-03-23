"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusDot } from "@/components/ui/StatusDot";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useDensityStore } from "@/stores/densityStore";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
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
      duration: 0.35,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

// Setting section component
function SettingSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="p-5">
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-medium text-noir-200">
              {title}
            </h3>
            {description && (
              <p className="text-xs text-noir-500 mt-0.5">{description}</p>
            )}
          </div>
          {children}
        </div>
      </Card>
    </motion.div>
  );
}

export default function SettingsPage() {
  const { wsConnected } = useDashboardStore();
  const { density, setDensity } = useDensityStore();

  // Map websocket status
  const connectionStatus = wsConnected ? "live" as const : "offline" as const;

  const densityOptions = [
    { value: "comfortable", label: "Comfortable", description: "Spacious layout" },
    { value: "compact", label: "Compact", description: "Balanced spacing" },
    { value: "dense", label: "Dense", description: "Condensed view" },
  ] as const;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 max-w-2xl"
    >
      {/* Page header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-xl font-serif text-noir-100">Settings</h1>
        <p className="text-sm text-noir-500 mt-0.5">
          Configure your dashboard preferences
        </p>
      </motion.div>

      {/* Connection status */}
      <SettingSection
        title="Connection Status"
        description="Real-time connection to Kalshi trading servers"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <StatusDot status={connectionStatus} size="lg" showLabel />
          </div>
          <Button variant="secondary" size="sm">
            Reconnect
          </Button>
        </div>
      </SettingSection>

      {/* Display density */}
      <SettingSection
        title="Display Density"
        description="Adjust the spacing and sizing of UI elements"
      >
        <div className="flex gap-2">
          {densityOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setDensity(option.value)}
              className={cn(
                "flex-1 px-4 py-3 rounded-lg border transition-all duration-200",
                density === option.value
                  ? "border-copper-500 bg-copper-500/10"
                  : "border-noir-700 hover:border-noir-600 bg-noir-800/30"
              )}
            >
              <span
                className={cn(
                  "block text-sm font-medium",
                  density === option.value ? "text-copper-400" : "text-noir-300"
                )}
              >
                {option.label}
              </span>
              <span className="block text-xs text-noir-500 mt-0.5">
                {option.description}
              </span>
            </button>
          ))}
        </div>
      </SettingSection>

      {/* API Configuration */}
      <SettingSection
        title="API Configuration"
        description="Kalshi API connection settings"
      >
        <div className="space-y-0">
          <div className="flex items-center justify-between py-2.5 border-b border-noir-800/50">
            <span className="text-sm text-noir-400">API Endpoint</span>
            <span className="text-sm font-mono text-noir-300">
              api.elections.kalshi.com
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-noir-800/50">
            <span className="text-sm text-noir-400">Backend URL</span>
            <span className="text-sm font-mono text-noir-300">
              localhost:8000
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-sm text-noir-400">Version</span>
            <span className="text-sm font-mono text-copper-400">
              v1.0.0
            </span>
          </div>
        </div>
      </SettingSection>

      {/* About */}
      <SettingSection title="About">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-11 h-11 rounded-lg bg-gradient-to-br from-copper-500/20 to-copper-600/10 border border-copper-500/10">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              className="text-copper-400"
            >
              <path
                d="M7 4V20M7 12L17 4M7 12L17 20"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-noir-200">
              Kalshi Trading Dashboard
            </p>
            <p className="text-xs text-noir-500">
              Terminal Luxe Edition
            </p>
          </div>
        </div>
      </SettingSection>
    </motion.div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Navigation items
const navItems = [
  {
    href: "/",
    label: "Dashboard",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 10L10 3L17 10M5 8.5V16C5 16.5523 5.44772 17 6 17H8.5V13C8.5 12.4477 8.94772 12 9.5 12H10.5C11.0523 12 11.5 12.4477 11.5 13V17H14C14.5523 17 15 16.5523 15 16V8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    href: "/positions",
    label: "Positions",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 17V7M10 17V3M17 17V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/orders",
    label: "Orders",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 5H16M4 10H12M4 15H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/fills",
    label: "Fills",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 4L8 8M8 4L4 8M12 4L16 8M16 4L12 8M4 12L8 16M8 12L4 16M12 12L16 16M16 12L12 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/analytics",
    label: "Analytics",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 3V17H17M6 14L9 10L12 12L16 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    href: "/ev-bets",
    label: "+EV Bets",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 3L12.5 8.5L18 9.5L14 13.5L15 19L10 16L5 19L6 13.5L2 9.5L7.5 8.5L10 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M16.5 10C16.5 9.65 16.47 9.31 16.42 8.98L18.19 7.59C18.35 7.47 18.4 7.24 18.29 7.05L16.59 4.11C16.48 3.92 16.26 3.85 16.06 3.92L13.98 4.77C13.44 4.35 12.84 4.01 12.18 3.77L11.86 1.55C11.83 1.33 11.64 1.17 11.42 1.17H8C7.78 1.17 7.59 1.33 7.56 1.55L7.24 3.77C6.58 4.01 5.98 4.35 5.44 4.77L3.36 3.92C3.16 3.85 2.94 3.92 2.83 4.11L1.13 7.05C1.02 7.24 1.07 7.47 1.23 7.59L3 8.98C2.95 9.31 2.92 9.65 2.92 10C2.92 10.35 2.95 10.69 3 11.02L1.23 12.41C1.07 12.53 1.02 12.76 1.13 12.95L2.83 15.89C2.94 16.08 3.16 16.15 3.36 16.08L5.44 15.23C5.98 15.65 6.58 15.99 7.24 16.23L7.56 18.45C7.59 18.67 7.78 18.83 8 18.83H11.42C11.64 18.83 11.83 18.67 11.86 18.45L12.18 16.23C12.84 15.99 13.44 15.65 13.98 15.23L16.06 16.08C16.26 16.15 16.48 16.08 16.59 15.89L18.29 12.95C18.4 12.76 18.35 12.53 18.19 12.41L16.42 11.02C16.47 10.69 16.5 10.35 16.5 10Z" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
];

// Tooltip component for nav items
function NavTooltip({ children, label }: { children: React.ReactNode; label: string }) {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}

      {/* Tooltip */}
      <motion.div
        initial={false}
        animate={{
          opacity: isHovered ? 1 : 0,
          x: isHovered ? 0 : -8,
          scale: isHovered ? 1 : 0.95,
        }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        className={cn(
          "absolute left-full top-1/2 -translate-y-1/2 ml-3 z-[60]",
          "pointer-events-none"
        )}
      >
        <div className={cn(
          "px-3 py-1.5 rounded-md",
          "bg-noir-800 border border-noir-600",
          "shadow-xl shadow-noir-950/50",
          "whitespace-nowrap"
        )}>
          <span className="text-xs font-medium text-noir-100">{label}</span>
        </div>

        {/* Tooltip arrow */}
        <div className={cn(
          "absolute right-full top-1/2 -translate-y-1/2",
          "border-4 border-transparent border-r-noir-800"
        )} />
      </motion.div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 bottom-0 z-50",
        "w-[72px] flex flex-col",
        "bg-noir-900/95 backdrop-blur-xl",
        "border-r border-noir-800"
      )}
    >
      {/* Copper accent line */}
      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-copper-500 via-copper-400/50 to-transparent" />

      {/* Grain texture */}
      <div className="grain-texture opacity-20 pointer-events-none" />

      {/* Logo */}
      <div className="relative flex items-center justify-center h-16 border-b border-noir-800">
        <Link href="/" className="flex items-center justify-center">
          {/* K Logo with copper gradient */}
          <div className="relative flex items-center justify-center w-10 h-10">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-copper-500/20 to-copper-600/10" />
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative text-copper-400"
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
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-hidden">
        {navItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <NavTooltip key={item.href} label={item.label}>
              <Link
                href={item.href}
                className={cn(
                  "relative flex items-center justify-center w-[48px] h-[44px] rounded-lg mx-auto",
                  "transition-all duration-200",
                  "group",
                  isActive
                    ? "bg-copper-500/15 text-copper-400"
                    : "text-noir-400 hover:text-noir-100 hover:bg-noir-800/50"
                )}
              >
                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-copper-500"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}

                {/* Icon */}
                <span className={cn(
                  "flex-shrink-0 transition-colors duration-200",
                  isActive && "text-copper-400"
                )}>
                  {item.icon}
                </span>

                {/* Hover glow */}
                <div className={cn(
                  "absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300",
                  "bg-gradient-to-r from-copper-500/10 to-transparent",
                  "group-hover:opacity-100"
                )} />
              </Link>
            </NavTooltip>
          );
        })}
      </nav>

      {/* Bottom section - version indicator */}
      <div className="px-3 py-4 border-t border-noir-800">
        <div className="flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-copper-500/50" />
        </div>
      </div>
    </aside>
  );
}

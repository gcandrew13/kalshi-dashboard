"use client";

import { useMemo } from "react";
import { Position, SportCategory, categorizeEvent, calculateUnrealizedPnL } from "@/lib/kalshi-types";

export interface MarketGroup {
  ticker: string;
  market_title: string;
  positions: Position[];
  aggregates: {
    totalPnL: number;
    totalExposure: number;
    count: number;
  };
}

export interface EventGroup {
  event_ticker: string;
  event_title: string;
  markets: MarketGroup[];
  aggregates: {
    totalPnL: number;
    totalExposure: number;
    count: number;
  };
}

export interface SportGroup {
  sport: SportCategory;
  events: EventGroup[];
  aggregates: {
    totalPnL: number;
    totalExposure: number;
    count: number;
  };
}

export function useGroupedPositions(positions: Position[]) {
  return useMemo(() => {
    // Group by sport -> event -> market
    const sportMap = new Map<SportCategory, Map<string, Map<string, Position[]>>>();

    positions.forEach((position) => {
      const sport = categorizeEvent(position.category);
      const eventTicker = position.event_ticker;
      const marketTicker = position.ticker;

      if (!sportMap.has(sport)) {
        sportMap.set(sport, new Map());
      }
      const eventMap = sportMap.get(sport)!;

      if (!eventMap.has(eventTicker)) {
        eventMap.set(eventTicker, new Map());
      }
      const marketMap = eventMap.get(eventTicker)!;

      if (!marketMap.has(marketTicker)) {
        marketMap.set(marketTicker, []);
      }
      marketMap.get(marketTicker)!.push(position);
    });

    // Build the grouped structure with aggregates
    const result: SportGroup[] = [];

    sportMap.forEach((eventMap, sport) => {
      const events: EventGroup[] = [];
      let sportPnL = 0;
      let sportExposure = 0;
      let sportCount = 0;

      eventMap.forEach((marketMap, eventTicker) => {
        const markets: MarketGroup[] = [];
        let eventPnL = 0;
        let eventExposure = 0;
        let eventCount = 0;

        // Get event title from first position
        let eventTitle = "";

        marketMap.forEach((positionList, ticker) => {
          const marketPnL = positionList.reduce((sum, p) => sum + calculateUnrealizedPnL(p), 0);
          const marketExposure = positionList.reduce(
            (sum, p) => sum + Math.abs(p.position) * (p.position > 0 ? p.last_price : (100 - p.last_price)),
            0
          );

          if (!eventTitle && positionList.length > 0) {
            eventTitle = positionList[0].event_title;
          }

          markets.push({
            ticker,
            market_title: positionList[0]?.market_title || ticker,
            positions: positionList,
            aggregates: {
              totalPnL: marketPnL,
              totalExposure: marketExposure,
              count: positionList.length,
            },
          });

          eventPnL += marketPnL;
          eventExposure += marketExposure;
          eventCount += positionList.length;
        });

        // Sort markets by absolute P&L
        markets.sort((a, b) => Math.abs(b.aggregates.totalPnL) - Math.abs(a.aggregates.totalPnL));

        events.push({
          event_ticker: eventTicker,
          event_title: eventTitle,
          markets,
          aggregates: {
            totalPnL: eventPnL,
            totalExposure: eventExposure,
            count: eventCount,
          },
        });

        sportPnL += eventPnL;
        sportExposure += eventExposure;
        sportCount += eventCount;
      });

      // Sort events by absolute P&L
      events.sort((a, b) => Math.abs(b.aggregates.totalPnL) - Math.abs(a.aggregates.totalPnL));

      result.push({
        sport,
        events,
        aggregates: {
          totalPnL: sportPnL,
          totalExposure: sportExposure,
          count: sportCount,
        },
      });
    });

    // Sort sports by count (most positions first)
    result.sort((a, b) => b.aggregates.count - a.aggregates.count);

    return result;
  }, [positions]);
}

# Kalshi Dashboard Documentation

Personal trading dashboard for Kalshi prediction markets with multi-account support, real-time WebSocket updates, data persistence to Supabase, and comprehensive analytics.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Pages](#pages)
4. [Architecture](#architecture)
5. [Dependencies](#dependencies)
6. [Environment Configuration](#environment-configuration)
7. [Database Schema](#database-schema)
8. [Setup & Running](#setup--running)
9. [API Endpoints](#api-endpoints)

---

## Overview

The Kalshi Dashboard is a Next.js application that provides:

- **Multi-Account Support**: Manage and view data across multiple Kalshi trading accounts
- **Real-Time Updates**: WebSocket connection for live fills and order updates
- **Data Persistence**: Automatic sync to Supabase for historical analysis
- **Analytics**: P&L tracking, equity curves, win rates, and performance metrics
- **Responsive UI**: Adaptive layouts with density options (comfortable/compact/dense)

---

## Features

### Multi-Account Support
- Toggle between individual accounts or aggregate data across all selected accounts
- Per-account balance cards with custom colors
- Account selection persisted in localStorage via Zustand

### Real-Time Updates
- WebSocket connection with automatic reconnection and exponential backoff
- 10-second heartbeat interval to maintain connection
- Subscribes to `fill` and `user_orders` channels
- Optimistic cache updates with debounced invalidation (500ms batching)

### Data Synchronization
- Periodic background sync to Supabase database
- Adaptive polling: pauses when tab is hidden, resumes on visibility
- Adjusts intervals based on WebSocket connection status
- Cursor-based pagination for fill history sync

### Charting
- **Equity Curves**: Lightweight Charts library for time-series visualization
- **P&L by Category**: Recharts for bar/pie chart analytics
- **AG Grid**: High-performance data tables for positions, orders, and fills

---

## Pages

| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | `src/app/page.tsx` | Dashboard with balances, P&L summary, equity curve, top positions, activity feed |
| `/positions` | `src/app/positions/page.tsx` | Portfolio management with flat/grouped views, sport/category filtering |
| `/orders` | `src/app/orders/page.tsx` | Active order monitoring with cancel functionality |
| `/fills` | `src/app/fills/page.tsx` | Complete trade history with date range filtering |
| `/analytics` | `src/app/analytics/page.tsx` | Performance metrics, equity curves, P&L by category charts |
| `/settings` | `src/app/settings/page.tsx` | API connection status, UI density, credentials guide |

### Dashboard (`/`)
- Account summary cards showing balance, available balance, portfolio value
- Quick stats grid: Total P&L, Realized P&L, Unrealized P&L, Win Rate, Open Positions, Pending Orders
- 30-day equity curve using Lightweight Charts
- Top positions by absolute value
- Recent activity feed (latest fills)

### Positions (`/positions`)
- Flat view: all positions in AG Grid table
- Grouped view: positions grouped by event with expandable rows
- Sport/category filtering
- Real-time price updates and unrealized P&L calculation

### Orders (`/orders`)
- Active orders with status indicators
- Cancel order functionality
- Filter by status (open, pending, filled, canceled)

### Fills (`/fills`)
- Complete trade history with enriched P&L data
- Date range filtering
- Pagination support
- Export capabilities

### Analytics (`/analytics`)
- Performance summary: total P&L, realized P&L, win rate, trade count
- Equity curve over configurable time periods
- P&L breakdown by category/sport

### Settings (`/settings`)
- API connection status indicator
- WebSocket connection status
- UI density selector (comfortable/compact/dense)
- Credentials configuration guide

---

## Architecture

### State Management

#### Zustand Stores

| Store | File | Purpose |
|-------|------|---------|
| `accountStore` | `src/stores/accountStore.ts` | Account selection, multi-account state |
| `dashboardStore` | `src/stores/dashboardStore.ts` | WebSocket status, last update timestamps |
| `filterStore` | `src/stores/filterStore.ts` | UI filters (date range, category, status) |
| `websocketStore` | `src/stores/websocketStore.ts` | WebSocket connection state, subscriptions |
| `densityStore` | `src/stores/densityStore.ts` | UI density preference |
| `columnPreferencesStore` | `src/stores/columnPreferencesStore.ts` | AG Grid column visibility/order |

#### React Query
- Server state caching with automatic refetch
- Stale time: 30 seconds for most queries
- Background refetch on window focus
- Query keys namespaced under `["kalshi", ...]`

### Data Hooks

| Hook | File | Purpose |
|------|------|---------|
| `useAccounts` | `src/hooks/useAccounts.ts` | Fetch and manage account list |
| `useBalance` | `src/hooks/useBalance.ts` | Account balances and totals |
| `usePositions` | `src/hooks/usePositions.ts` | Open positions with market data |
| `useOrders` | `src/hooks/useOrders.ts` | Active orders |
| `useFills` | `src/hooks/useFills.ts` | Trade history with pagination |
| `useAnalytics` | `src/hooks/useAnalytics.ts` | P&L analytics and equity curves |
| `useGroupedPositions` | `src/hooks/useGroupedPositions.ts` | Positions grouped by event |
| `useKalshiWebSocket` | `src/hooks/useKalshiWebSocket.ts` | WebSocket connection management |
| `useDataSync` | `src/hooks/useDataSync.ts` | Background data sync to Supabase |
| `usePageVisibility` | `src/hooks/usePageVisibility.ts` | Page visibility detection for adaptive polling |

### Data Flow

```
┌─────────────────┐
│  User selects   │
│    accounts     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  accountStore   │──────────────────────────┐
│    updates      │                          │
└────────┬────────┘                          │
         │                                   │
         ▼                                   ▼
┌─────────────────┐                ┌─────────────────┐
│  Data hooks     │                │  WebSocket      │
│  query API per  │◀───────────────│  receives live  │
│ selected account│   refetch      │    updates      │
└────────┬────────┘  triggers      └─────────────────┘
         │
         ▼
┌─────────────────┐
│  Results        │
│  aggregated at  │
│   hook level    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  React Query    │
│  cache updated  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   UI renders    │
│   latest data   │
└─────────────────┘
```

---

## Dependencies

### Core Framework
- `next@16` - React framework with App Router
- `react@19` - UI library
- `typescript@5` - Type safety

### State Management
- `zustand@5` - Client state management with persistence middleware
- `@tanstack/react-query@5` - Server state management and caching

### UI Components
- `@radix-ui/*` - Unstyled accessible components (dialog, dropdown, select, tabs, tooltip)
- `lucide-react` - Icon library
- `ag-grid-community@33` / `ag-grid-react@33` - High-performance data grid
- `recharts@3` - React charting library
- `lightweight-charts@5` - TradingView's charting library for equity curves

### Styling
- `tailwindcss@4` - Utility-first CSS
- `class-variance-authority` - Component variant management
- `clsx` / `tailwind-merge` - Class name utilities

### Backend/Database
- `@supabase/supabase-js@2` - Supabase client
- `@supabase/ssr` - Supabase server-side rendering utilities

### Utilities
- `date-fns@4` - Date manipulation

### Dev Dependencies
- `eslint` / `eslint-config-next` - Linting
- `shadcn` - Component generator
- `tw-animate-css` - Animation utilities

### External Services

#### 1. Kalshi API
- Trading platform API for orders, fills, positions, balance
- RSA-PSS authentication with private key signing
- WebSocket for real-time updates

#### 2. Supabase
- PostgreSQL database for data persistence
- Row Level Security enabled
- Used for historical fills, analytics snapshots, preferences

#### 3. FastAPI Backend (`api/`)
- Proxy server handling Kalshi authentication
- Data transformation (dollars to cents, status mapping)
- Multi-account credential management
- WebSocket proxying

---

## Environment Configuration

### Frontend (`kalshi-dashboard/.env.local`)

```bash
# API URL for the FastAPI backend
NEXT_PUBLIC_API_URL=http://localhost:8000

# Supabase Configuration (for data persistence and preferences)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Backend (`api/.env`)

```bash
# =============================================================================
# Kalshi Account Configuration
# =============================================================================

# Multi-account setup
# Use pattern: KALSHI_<ACCOUNT_ID>_ACCESS_KEY, KALSHI_<ACCOUNT_ID>_PRIVATE_KEY_PATH

# Example for "production" account:
KALSHI_PRODUCTION_ACCESS_KEY=your-production-access-key
KALSHI_PRODUCTION_PRIVATE_KEY_PATH=/path/to/production_key.pem
KALSHI_PRODUCTION_NAME=Production
KALSHI_PRODUCTION_COLOR=#f97316

# Example for "personal" account:
KALSHI_PERSONAL_ACCESS_KEY=your-personal-access-key
KALSHI_PERSONAL_PRIVATE_KEY_PATH=/path/to/personal_key.pem
KALSHI_PERSONAL_NAME=Personal
KALSHI_PERSONAL_COLOR=#8b5cf6

# =============================================================================
# Supabase Configuration (for data sync/persistence)
# =============================================================================

SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# =============================================================================
# Sync Configuration
# =============================================================================

# Number of records to fetch per API call
SYNC_BATCH_SIZE=100

# Interval for scheduled background sync (in minutes)
SYNC_INTERVAL_MINUTES=5
```

### Account ID Naming Convention
- Account IDs are uppercase identifiers (e.g., `PRODUCTION`, `PERSONAL`)
- Used as prefix for environment variables
- Displayed name and color are configurable

---

## Database Schema

### Tables

#### `kalshi_user_accounts`
Maps Kalshi account IDs to display names and colors.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| kalshi_account_id | TEXT | Unique Kalshi account identifier |
| account_name | TEXT | Display name |
| color | TEXT | Hex color code |
| created_at | TIMESTAMPTZ | Creation timestamp |
| updated_at | TIMESTAMPTZ | Last update timestamp |

#### `kalshi_fills`
Historical trade fills.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| fill_id | TEXT | Kalshi fill ID |
| account_id | UUID | FK to kalshi_user_accounts |
| order_id | TEXT | Associated order ID |
| ticker | TEXT | Market ticker |
| event_ticker | TEXT | Parent event ticker |
| market_title | TEXT | Market title |
| side | TEXT | 'yes' or 'no' |
| action | TEXT | 'buy' or 'sell' |
| count | INTEGER | Number of contracts |
| price | INTEGER | Price in cents |
| fees | INTEGER | Trading fees in cents |
| is_taker | BOOLEAN | Taker or maker |
| created_time | TIMESTAMPTZ | Fill execution time |
| current_price | INTEGER | Current market price (enrichment) |
| market_status | TEXT | Market status (enrichment) |
| unrealized_pnl | INTEGER | Unrealized P&L (enrichment) |
| synced_at | TIMESTAMPTZ | Sync timestamp |

#### `kalshi_positions`
Current position snapshots.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| account_id | UUID | FK to kalshi_user_accounts |
| ticker | TEXT | Market ticker |
| event_ticker | TEXT | Parent event ticker |
| market_title | TEXT | Market title |
| event_title | TEXT | Event title |
| category | TEXT | Sport/category |
| position | INTEGER | Contract count (signed) |
| total_cost | INTEGER | Total cost basis in cents |
| last_price | INTEGER | Last known price |
| market_status | TEXT | open/closed/settled |
| expiration_time | TIMESTAMPTZ | Market expiration |
| synced_at | TIMESTAMPTZ | Sync timestamp |

#### `kalshi_orders`
Order snapshots.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| order_id | TEXT | Kalshi order ID |
| account_id | UUID | FK to kalshi_user_accounts |
| ticker | TEXT | Market ticker |
| side | TEXT | 'yes' or 'no' |
| action | TEXT | 'buy' or 'sell' |
| type | TEXT | limit/market |
| status | TEXT | open/filled/canceled |
| yes_price | INTEGER | Yes price in cents |
| no_price | INTEGER | No price in cents |
| original_count | INTEGER | Original order size |
| remaining_count | INTEGER | Remaining unfilled |
| filled_count | INTEGER | Filled amount |
| created_time | TIMESTAMPTZ | Order creation time |
| updated_time | TIMESTAMPTZ | Last update time |
| synced_at | TIMESTAMPTZ | Sync timestamp |

#### `kalshi_user_preferences`
UI settings per account.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| account_id | UUID | FK to kalshi_user_accounts |
| theme | TEXT | 'dark' (default) |
| density | TEXT | 'comfortable'/'compact'/'dense' |
| columns_config | JSONB | AG Grid column preferences |
| filters_config | JSONB | Saved filter states |
| updated_at | TIMESTAMPTZ | Last update timestamp |

#### `kalshi_analytics_snapshots`
Daily analytics aggregates.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| account_id | UUID | FK to kalshi_user_accounts |
| snapshot_date | DATE | Date of snapshot |
| total_pnl | INTEGER | Total P&L in cents |
| realized_pnl | INTEGER | Realized P&L |
| unrealized_pnl | INTEGER | Unrealized P&L |
| portfolio_value | INTEGER | Total portfolio value |
| cash_balance | INTEGER | Cash balance |
| win_count | INTEGER | Winning trades |
| loss_count | INTEGER | Losing trades |
| total_volume | INTEGER | Trading volume |
| total_fees | INTEGER | Total fees paid |

#### `kalshi_sync_state`
Sync progress tracking.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| account_id | UUID | FK to kalshi_user_accounts |
| data_type | TEXT | 'fills'/'positions'/'orders'/'analytics' |
| last_sync_time | TIMESTAMPTZ | Last successful sync |
| last_cursor | TEXT | Pagination cursor |
| records_synced | INTEGER | Total records synced |
| sync_status | TEXT | 'idle'/'syncing'/'completed'/'failed' |
| error_message | TEXT | Error details if failed |

### Indexes
- `idx_kalshi_fills_account_time` - Account + time for fill queries
- `idx_kalshi_fills_ticker` - Ticker lookups
- `idx_kalshi_positions_account` - Account-based position queries
- `idx_kalshi_positions_ticker` - Ticker lookups
- `idx_kalshi_orders_account_status` - Active orders by account
- `idx_kalshi_orders_ticker` - Ticker lookups
- `idx_kalshi_analytics_account_date` - Time-series analytics
- `idx_kalshi_sync_state_account` - Sync state lookups

### Row Level Security
All tables have RLS enabled with permissive policies for personal dashboard use. For production multi-user deployment, policies should be tied to `auth.uid()`.

---

## Setup & Running

### Prerequisites
- Node.js 18+
- Python 3.10+
- Supabase project (for persistence)
- Kalshi account with API credentials

### Frontend Setup

```bash
cd kalshi-dashboard

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Edit .env.local with your values
# - NEXT_PUBLIC_API_URL
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY

# Start development server
npm run dev
```

Dashboard runs on `http://localhost:3002`

### Backend Setup

```bash
cd api

# Create virtual environment
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env

# Edit .env with your Kalshi credentials and Supabase keys

# Start server
uvicorn api.main:app --reload --port 8000
```

API runs on `http://localhost:8000`

### Database Setup

1. Create a Supabase project at https://supabase.com
2. Navigate to SQL Editor
3. Run migrations in order:
   - `kalshi-dashboard/supabase/migrations/001_create_kalshi_schema.sql`
   - `kalshi-dashboard/supabase/migrations/002_add_sync_state.sql`

### Kalshi API Credentials

1. Log into Kalshi and navigate to Settings > API
2. Generate an API key (access key + private key)
3. Save the private key as a `.pem` file
4. Configure in `api/.env`:
   ```
   KALSHI_<ACCOUNT_ID>_ACCESS_KEY=your-access-key
   KALSHI_<ACCOUNT_ID>_PRIVATE_KEY_PATH=/absolute/path/to/key.pem
   KALSHI_<ACCOUNT_ID>_NAME=Display Name
   KALSHI_<ACCOUNT_ID>_COLOR=#hex
   ```

---

## API Endpoints

The FastAPI backend provides the following endpoints:

### Accounts
- `GET /api/kalshi/accounts` - List configured accounts

### Balance
- `GET /api/kalshi/balance` - Get account balance
- `GET /api/kalshi/balance?account_id=X` - Get specific account balance

### Positions
- `GET /api/kalshi/positions` - Get all positions
- `GET /api/kalshi/positions?account_id=X` - Get positions for account

### Orders
- `GET /api/kalshi/orders` - Get active orders
- `GET /api/kalshi/orders?account_id=X` - Get orders for account
- `DELETE /api/kalshi/orders/{order_id}` - Cancel order

### Fills
- `GET /api/kalshi/fills` - Get fill history
- `GET /api/kalshi/fills?account_id=X&cursor=Y&limit=Z` - Paginated fills

### Analytics
- `GET /api/kalshi/analytics` - Get P&L analytics
- `GET /api/kalshi/analytics?start_date=X&end_date=Y` - Date range

### Sync
- `POST /api/kalshi/sync` - Trigger manual sync to Supabase
- `GET /api/kalshi/sync/status` - Get sync status

### WebSocket
- `WS /api/kalshi/ws` - WebSocket proxy to Kalshi

---

## Development Notes

### Code Quality
```bash
npm run lint      # ESLint
npm run build     # Type checking + production build
```

### File Structure
```
kalshi-dashboard/
├── src/
│   ├── app/           # Next.js App Router pages
│   │   ├── page.tsx           # Dashboard
│   │   ├── positions/         # Positions page
│   │   ├── orders/            # Orders page
│   │   ├── fills/             # Fills page
│   │   ├── analytics/         # Analytics page
│   │   └── settings/          # Settings page
│   ├── components/    # React components
│   │   ├── account/   # Account selector, badges
│   │   ├── charts/    # EquityCurve, PnLByCategory
│   │   ├── dashboard/ # AccountSummaryCard, QuickStatsGrid, TopPositions, ActivityFeed
│   │   ├── grouping/  # GroupedPositionsView
│   │   ├── layout/    # Header, Sidebar
│   │   ├── tables/    # PositionsTable, OrdersTable, FillsTable (AG Grid)
│   │   └── ui/        # button, card, badge, StatusDot, PnLCell, etc.
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utilities
│   │   ├── api.ts             # API client
│   │   ├── kalshi-types.ts    # TypeScript types
│   │   ├── supabase.ts        # Supabase client
│   │   ├── ag-grid.ts         # AG Grid utilities
│   │   └── utils.ts           # General utilities
│   └── stores/        # Zustand stores
├── supabase/
│   └── migrations/    # SQL migrations
└── public/            # Static assets
```

### WebSocket Message Types
- `subscribe` - Subscribe to channel
- `ping` / `pong` - Heartbeat
- `message` - Data update
  - `fill` - New trade fill
  - `order_update` - Order status change
  - `position_update` - Position change
  - `ticker` - Market price update

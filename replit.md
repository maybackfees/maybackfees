# Mayback - Trading Volume Rewards Platform

## Overview

Mayback is a Solana-based platform that redistributes Pump.fun creator fees to the most active traders in rolling time windows. The system monitors trading activity on Pump.fun tokens, tracks volume in 5-minute rounds, and automatically distributes 100% of collected creator fees to the top 10 traders proportionally based on their trading volume.

**Core Mechanic:** Every 5 minutes, the platform analyzes all connected wallets, calculates trading volume (buys + sells), and redistributes creator fees to top performers. Think of it as "volume mining" or cashback for active Pump.fun traders.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React 18 with TypeScript using Vite as the build tool

**UI Library:** Radix UI components styled with Tailwind CSS following a custom design system

**Design System:**
- **Color Palette:** White dominant background (#FFFFFF), Mayhem Red accents (#FF1744 or #FF0033), dark text (#0B0B0F), secondary greys for borders
- **Typography:** Inter font family, bold geometric sans-serif for headings, uppercase treatment for branding
- **Component Structure:** Shadcn/ui component library with custom configurations for consistent theming
- **Responsive Design:** Mobile-first approach with Tailwind breakpoints, full mobile optimization

**State Management:**
- TanStack Query (React Query) for server state management with 2-second polling intervals for live data
- React hooks for local component state
- Wouter for lightweight client-side routing

**Key Features:**
- Live countdown timer showing remaining time in current round
- Real-time leaderboard updates displaying top traders and their projected rewards
- Animated hero section with staggered text animations and glowing effects
- Historical rewards display with expandable round details

### Backend Architecture

**Runtime:** Node.js with Express.js server

**Language:** TypeScript with ES modules

**API Design:** RESTful JSON API with the following endpoints:
- `GET /api/rounds/current` - Returns active round data with live leaderboard
- `GET /api/rounds/history` - Returns completed rounds with winners

**Background Services:**

**PumpfunMonitor Service:**
- Monitors Pump.fun token transactions in real-time via Solana blockchain
- Tracks trading volume per wallet address within 5-minute windows
- Automatically finalizes rounds and distributes rewards
- Handles round recovery on service restart (checks for expired rounds)
- Increments volume atomically as transactions are detected

**Round Management:**
- Creates new rounds every 5 minutes with unique round numbers
- Tracks total volume and fee pool per round
- Calculates proportional reward distribution based on volume percentage
- Stores round winners with their final rewards

### Data Storage

**Database:** PostgreSQL via Neon serverless

**ORM:** Drizzle ORM with full TypeScript support

**Schema Design:**

**Users Table:**
- Standard authentication schema with username/password
- UUID primary keys

**Rounds Table:**
- Sequential round numbers
- Start/end timestamps for 5-minute windows
- Total volume and fee pool tracking (stored as text for precision)
- Status field (active/completed)

**Trade Volumes Table:**
- Links to round via foreign key
- Wallet address (Solana public key, 44 characters)
- Cumulative volume per wallet per round (text for precision)
- Trade count tracking
- Unique constraint on (roundId, walletAddress) to prevent duplicates

**Round Winners Table:**
- Final leaderboard snapshot after round completion
- Rank, wallet address, final volume
- Calculated reward amount

**Design Decisions:**
- Using text fields for financial amounts (volume, fees, rewards) to avoid floating-point precision issues
- Composite unique indexes to ensure data integrity
- Normalized schema separating ongoing round data from historical winners

### External Dependencies

**Solana Integration:**
- `@solana/web3.js` for blockchain interaction
- Connects to Helius RPC endpoint for fast, reliable transaction monitoring
- Monitors Pump.fun program ID: `6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P`
- Uses WebSocket connections for real-time transaction streaming

**Helius API:**
- Premium Solana RPC provider with Pump.fun-specific APIs
- Provides transaction parsing and enhanced reliability
- Required environment variable: `HELIUS_API_KEY`

**Wallet Management:**
- Treasury wallet (funded wallet) distributes rewards to winners
- Creator wallet receives Pump.fun creator fees
- Uses base58 encoding for private key storage
- Required environment variables: `TREASURY_PRIVATE_KEY`, `TREASURY_PUBLIC_KEY`

**Database Connection:**
- Neon serverless PostgreSQL with WebSocket support
- Connection pooling via `@neondatabase/serverless`
- Required environment variable: `DATABASE_URL`

**Third-Party UI Components:**
- Radix UI primitives for accessible, unstyled components
- Lucide React for consistent iconography
- React Day Picker for calendar functionality (if needed)
- React Icons for brand icons (e.g., X/Twitter)

**Development Tools:**
- Vite with HMR for fast development iteration
- Replit-specific plugins for runtime error overlays and dev banners
- TSX for running TypeScript directly in development
- Drizzle Kit for database migrations and schema management
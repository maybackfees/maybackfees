# Mayback Implementation Guide - Pump.fun Integration

This document outlines how to make Mayback work with **Pump.fun tokens** (no custom smart contract needed!).

## 🎯 Simplified Approach - Using Pump.fun

**Good news!** You can build Mayback on top of existing Pump.fun tokens without deploying your own smart contract. Here's how:

### How It Works:
1. Monitor trades on Pump.fun tokens in real-time
2. Track which wallets trade the most volume in 10-minute windows
3. Collect a portion of trading fees or use your own treasury
4. Automatically redistribute rewards to top 10 traders every 10 minutes

## 🔧 What You Actually Need

### 1. **Solana RPC Connection**
To monitor Pump.fun transactions in real-time:

```bash
# Use a fast RPC provider
# Recommended: Helius (has Pump.fun specific APIs)
```

**Environment Variables:**
```bash
HELIUS_API_KEY=your_helius_api_key
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=your_helius_api_key
```

### 2. **Treasury Wallet**
A Solana wallet that:
- Collects fees (or you fund it directly)
- Distributes rewards to winners every 10 minutes

**You need:**
```bash
TREASURY_PRIVATE_KEY=your_wallet_private_key_base58
TREASURY_PUBLIC_KEY=your_wallet_public_key
```

### 3. **Backend Service** (Node.js/TypeScript)

#### Track Pump.fun Trades
```typescript
// Example: Monitor Pump.fun trades
import { Connection, PublicKey } from '@solana/web3.js';

const PUMPFUN_PROGRAM_ID = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
const connection = new Connection(process.env.SOLANA_RPC_URL);

// Listen to Pump.fun program transactions
connection.onLogs(
  new PublicKey(PUMPFUN_PROGRAM_ID),
  (logs) => {
    // Parse trade data
    // Track wallet address + volume
  },
  'confirmed'
);
```

#### OR Use Helius Webhooks (Easier!)
Helius can send you webhooks whenever trades happen on Pump.fun:

```typescript
// Register webhook with Helius
// They'll ping your backend on every trade
// Parse the data and update your round tracker
```

### 4. **Round Management System**

```typescript
interface Round {
  roundNumber: number;
  startTime: Date;
  endTime: Date;
  traders: Map<string, number>; // wallet -> volume
  feePool: number;
}

// Every 10 minutes:
// 1. Finalize current round
// 2. Calculate top 10 traders
// 3. Distribute rewards
// 4. Start new round
```

### 5. **Cron Job for Distributions**

```typescript
import cron from 'node-cron';

// Run every 10 minutes
cron.schedule('*/10 * * * *', async () => {
  console.log('Finalizing round...');
  
  // 1. Get top 10 traders by volume
  const winners = getTop10Traders();
  
  // 2. Calculate proportional rewards
  const rewards = calculateRewards(winners, totalFeePool);
  
  // 3. Send SOL from treasury to winners
  await distributeRewards(rewards);
  
  // 4. Save to database
  await saveRoundHistory();
  
  // 5. Start new round
  startNewRound();
});
```

### 6. **Reward Distribution**

```typescript
import { Connection, Keypair, LAMPORTS_PER_SOL, SystemProgram, Transaction } from '@solana/web3.js';

async function distributeRewards(winners: Winner[]) {
  const connection = new Connection(process.env.SOLANA_RPC_URL);
  const treasury = Keypair.fromSecretKey(
    bs58.decode(process.env.TREASURY_PRIVATE_KEY)
  );
  
  for (const winner of winners) {
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: treasury.publicKey,
        toPubkey: new PublicKey(winner.wallet),
        lamports: winner.rewardSOL * LAMPORTS_PER_SOL,
      })
    );
    
    await connection.sendTransaction(transaction, [treasury]);
  }
}
```

## 📊 Database Schema

You'll need to store:

```sql
-- Rounds table
CREATE TABLE rounds (
  id SERIAL PRIMARY KEY,
  round_number INT UNIQUE,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  total_volume DECIMAL,
  fee_pool DECIMAL,
  status VARCHAR(20) -- 'active' or 'completed'
);

-- Round winners table
CREATE TABLE round_winners (
  id SERIAL PRIMARY KEY,
  round_id INT REFERENCES rounds(id),
  wallet_address VARCHAR(44),
  rank INT,
  volume DECIMAL,
  reward_amount DECIMAL,
  transaction_signature VARCHAR(88)
);

-- Real-time volume tracking (cleared every round)
CREATE TABLE active_traders (
  wallet_address VARCHAR(44) PRIMARY KEY,
  round_number INT,
  total_volume DECIMAL,
  last_updated TIMESTAMP
);
```

## 🚀 Implementation Steps

### Phase 1: Setup (Week 1)
1. ✅ Get Helius API key
2. ✅ Create treasury wallet
3. ✅ Set up PostgreSQL database
4. ✅ Install dependencies:
```bash
npm install @solana/web3.js bs58 node-cron
```

### Phase 2: Monitoring (Week 2)
1. Set up Helius webhook or transaction listener
2. Parse Pump.fun trade data
3. Update volume tracker in database
4. Test with devnet first

### Phase 3: Distribution System (Week 3)
1. Build cron job to run every 10 minutes
2. Implement top 10 calculation logic
3. Build reward distribution function
4. Test distributions on devnet

### Phase 4: Frontend Integration (Week 4)
1. Create API endpoints:
   - `GET /api/rounds/current` - Current round data
   - `GET /api/rounds/history` - Past rounds
   - `GET /api/rounds/:id/winners` - Winners for specific round
2. Replace mock data with real API calls
3. Add WebSocket for real-time updates

### Phase 5: Testing & Launch (Week 5-6)
1. Test entire flow end-to-end on devnet
2. Fund treasury wallet with real SOL
3. Switch to mainnet
4. Monitor first few rounds closely

## 💰 Fee Collection Options

### Option 1: Self-Funded
- You fund the treasury wallet
- Distribute fixed amounts every round
- Simple to start with

### Option 2: Collect Trading Fees
- Partner with token creators
- They send X% of fees to your treasury
- More sustainable long-term

### Option 3: Platform Fee
- Charge a small fee per trade
- Requires more integration

**Start with Option 1** (self-funded) to prove concept!

## 🔐 Security Checklist

- [ ] Treasury private key stored securely (environment variable, never commit)
- [ ] Rate limiting on APIs
- [ ] Validate wallet addresses before sending SOL
- [ ] Set max reward amount per round as safety measure
- [ ] Monitor treasury balance
- [ ] Set up alerts for failed transactions
- [ ] Test thoroughly on devnet first

## 📝 Example API Endpoints

```typescript
// Get current round data
app.get('/api/rounds/current', async (req, res) => {
  const round = await getCurrentRound();
  const leaderboard = await getTop10Traders(round.roundNumber);
  res.json({ round, leaderboard });
});

// Get rewards history
app.get('/api/rounds/history', async (req, res) => {
  const rounds = await getCompletedRounds({ limit: 20 });
  res.json(rounds);
});

// Get specific round winners
app.get('/api/rounds/:id/winners', async (req, res) => {
  const winners = await getRoundWinners(req.params.id);
  res.json(winners);
});
```

## 🎯 Key Dependencies

```json
{
  "@solana/web3.js": "^1.95.0",
  "bs58": "^5.0.0",
  "node-cron": "^3.0.3",
  "express": "^4.18.2",
  "pg": "^8.11.0"
}
```

## ⚡ Quick Start

1. **Get Helius API Key**: https://helius.dev
2. **Create Solana Wallet** (for treasury)
3. **Fund it with SOL** (for distributions)
4. **Set up environment**:
```bash
HELIUS_API_KEY=your_key
TREASURY_PRIVATE_KEY=your_private_key
DATABASE_URL=postgresql://...
```

5. **Start monitoring trades** and tracking volumes
6. **Launch first round!**

## 📈 Costs Estimate

- **Helius API**: Free tier works, Pro $50/mo for more requests
- **Solana transactions**: ~0.000005 SOL per transaction (~$0.0005)
- **10 winners per round**: ~0.00005 SOL in fees (~$0.005)
- **144 rounds per day**: ~$0.72/day in transaction fees
- **Rewards**: Whatever you choose to distribute!

## 💡 Pro Tips

1. **Start small**: Distribute $10-20 worth of SOL per round initially
2. **Test on devnet**: Free SOL from faucets
3. **Monitor closely**: First few rounds might have bugs
4. **Build community**: Marketing is key to getting traders
5. **Transparency**: Show all transactions on-chain

## 🚨 Current Status

✅ Your UI is **complete and beautiful**  
⏳ Need to build backend tracking system (2-4 weeks)  
⏳ Need to set up treasury and distribution system  

**You can launch a working MVP in 1 month with this approach!**

No custom smart contract needed - just monitoring, tracking, and distributions! 🎉

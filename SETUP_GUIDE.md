# 🚀 Mayback Setup Guide - Everything You Need

This guide contains **every link and step** to make Mayback work with Pump.fun creator fees.

## 📋 Overview

**What you're building:**
- Monitor Pump.fun trades in real-time
- Track top 10 traders by volume every 5 minutes
- Automatically claim Pump.fun creator fees
- Distribute those fees to winners
- Repeat every 5 minutes, 24/7

---

## 🔗 Step 1: Get Helius API Key (Transaction Monitoring)

**Helius** monitors all Solana transactions in real-time, including Pump.fun trades.

### Sign Up:
👉 **https://www.helius.dev/**

1. Click "Start Building for Free"
2. Sign up with email or GitHub
3. Create a new project
4. Copy your API key

### Pricing:
- **Free Tier**: 100k credits/month (good for testing)
- **Pro Plan**: $50/month (recommended for production)

### What you'll get:
```
HELIUS_API_KEY=your-api-key-here
```

---

## 🔗 Step 2: Create Solana Wallets

You need **TWO wallets**:

### A. Creator Wallet (Your Pump.fun Token)
This is the wallet that created your Pump.fun token and receives creator fees.

**Create with Phantom:**
👉 **https://phantom.app/**
1. Download Phantom browser extension or mobile app
2. Create new wallet
3. **SAVE YOUR SEED PHRASE** (12-24 words) securely
4. Copy your public address (starts with `A-Z` or numbers)

### B. Treasury Wallet (For Mayback)
This wallet will:
- Receive claimed creator fees
- Distribute rewards to winners

**Option 1: Use Same Phantom Wallet**
- You can use the same wallet as above

**Option 2: Create Separate Wallet (Recommended)**
- Create another Phantom wallet for Mayback specifically
- Better organization and security

### What you'll need:
```bash
# Your creator wallet (receives Pump.fun fees)
CREATOR_WALLET_ADDRESS=YourCreatorWalletPublicKey

# Your treasury wallet (Mayback uses this)
TREASURY_PUBLIC_KEY=YourTreasuryWalletPublicKey
TREASURY_PRIVATE_KEY=YourTreasuryWalletPrivateKeyBase58
```

### How to Export Private Key from Phantom:
1. Open Phantom
2. Click Settings (gear icon)
3. Click "Export Private Key"
4. Enter password
5. Copy the private key (Base58 format)

⚠️ **NEVER share your private key with anyone!**

---

## 🔗 Step 3: Set Up Pump.fun Token

You need a Pump.fun token to collect creator fees from.

### Create a Pump.fun Token:
👉 **https://pump.fun/**

1. Click "Start a New Coin"
2. Upload image, name, ticker
3. Pay creation fee (~0.02 SOL)
4. Your wallet becomes the creator wallet
5. Creator fees will accumulate automatically

### Important:
- You earn **1% of all trading volume** as creator fees
- Fees accumulate in your creator wallet
- Mayback will claim these fees every 5 minutes

---

## 🔗 Step 4: Pump.fun Program Information

You'll need this to interact with Pump.fun programmatically.

### Pump.fun Program ID:
```
6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P
```

### Useful Resources:
- **Pump.fun API Docs**: https://docs.pump.fun/
- **Solana Explorer**: https://solscan.io/
- **Check your token**: https://pump.fun/board

---

## 🔗 Step 5: Get Solana RPC Access

You need an RPC endpoint to interact with Solana blockchain.

### Option 1: Helius RPC (Recommended - Same as Step 1)
Your Helius API key includes RPC access:
```
https://mainnet.helius-rpc.com/?api-key=YOUR_HELIUS_API_KEY
```

### Option 2: QuickNode
👉 **https://www.quicknode.com/**
- Free tier available
- Create Solana endpoint
- Copy your RPC URL

### Option 3: Public RPCs (Not Recommended for Production)
```
https://api.mainnet-beta.solana.com (slow, rate limited)
```

---

## 🔗 Step 6: Install Dependencies

In your Replit project, install these packages:

```bash
npm install @solana/web3.js bs58 node-cron @coral-xyz/anchor
```

**What each does:**
- `@solana/web3.js`: Interact with Solana blockchain
- `bs58`: Encode/decode wallet keys
- `node-cron`: Schedule tasks every 5 minutes
- `@coral-xyz/anchor`: Work with Solana programs

---

## 🔗 Step 7: Understanding Pump.fun Creator Fees

### How Pump.fun Fees Work:
1. **Trading Fee**: 1% of every trade
2. **Creator Gets**: 100% of that 1% fee
3. **Accumulation**: Fees sit in your creator wallet
4. **Claiming**: You can withdraw anytime (or automate it!)

### Example:
```
Someone buys $1000 worth of your token
→ 1% fee = $10
→ You (creator) get $10 in SOL
```

### Your token address:
Find it on pump.fun after creation, looks like:
```
TokenAddress: pump7xJ...xD2k (example)
```

---

## 🔗 Step 8: Set Up Environment Variables

Create a `.env` file in your Replit project:

```bash
# Helius API (from Step 1)
HELIUS_API_KEY=your-helius-api-key

# Solana RPC
SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=your-helius-api-key
SOLANA_NETWORK=mainnet-beta

# Your Pump.fun Token
PUMPFUN_TOKEN_ADDRESS=your-token-address-from-pumpfun
PUMPFUN_PROGRAM_ID=6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P

# Creator Wallet (receives pump.fun fees)
CREATOR_WALLET_ADDRESS=your-creator-wallet-public-key
CREATOR_WALLET_PRIVATE_KEY=your-creator-wallet-private-key

# Treasury Wallet (Mayback uses this)
TREASURY_PUBLIC_KEY=your-treasury-wallet-public-key
TREASURY_PRIVATE_KEY=your-treasury-wallet-private-key

# Database (already configured in Replit)
DATABASE_URL=postgresql://your-database-url
```

---

## 🔗 Step 9: Testing on Devnet First

**IMPORTANT**: Test everything on devnet before using real money!

### Get Devnet SOL (Free):
👉 **https://faucet.solana.com/**
1. Enter your wallet address
2. Click "Airdrop"
3. Get 1-2 SOL for testing

### Change to Devnet:
```bash
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_NETWORK=devnet
```

---

## 📊 What Your Backend Needs to Do

### Every 5 Minutes Automatically:

```typescript
1. Monitor all trades on your Pump.fun token
2. Track which wallets traded the most volume
3. Claim accumulated creator fees from Pump.fun
4. Calculate rewards:
   - Top trader gets biggest % of fees
   - 2nd-10th get proportional shares
5. Send SOL from treasury → winners
6. Save round to database
7. Start new round
```

---

## 🔒 Security Checklist

- [ ] Private keys stored in `.env` file (not in code)
- [ ] `.env` added to `.gitignore`
- [ ] Test on devnet first
- [ ] Set maximum reward limits
- [ ] Monitor treasury balance
- [ ] Set up error alerts

---

## 💰 Estimated Costs

### Setup Costs:
- **Pump.fun token creation**: ~0.02 SOL (~$2)
- **Helius API**: Free to start, $50/mo for production
- **Solana transaction fees**: ~0.000005 SOL per transaction

### Operating Costs (per day):
- **288 rounds** (every 5 mins, 24 hours)
- **10 winners per round** = 2,880 transactions
- **Cost**: ~0.014 SOL/day (~$1.40/day) in transaction fees
- **Rewards**: Whatever creator fees you collect!

---

## 📈 Example Economics

Let's say your token does:
- **$10,000 volume per day**
- **1% trading fee** = $100 in fees
- **You get 100%** = $100/day in SOL

You can distribute:
- **$100/day** across 288 rounds
- **~$0.35 per round** to winners
- Traders are incentivized to trade more!

---

## 🎯 Quick Start Checklist

- [ ] Get Helius API key
- [ ] Create/export Phantom wallet
- [ ] Create Pump.fun token
- [ ] Install NPM packages
- [ ] Set up `.env` file
- [ ] Test on devnet
- [ ] Build monitoring script
- [ ] Build distribution script
- [ ] Set up cron job (every 5 mins)
- [ ] Test full flow on devnet
- [ ] Launch on mainnet!

---

## 🆘 Support Resources

- **Helius Discord**: https://discord.gg/helius
- **Solana Discord**: https://discord.gg/solana
- **Pump.fun Telegram**: https://t.me/pumpfunofficial
- **Phantom Support**: https://help.phantom.app/

---

## 📞 Next Steps

1. **Sign up for everything above**
2. **Collect all your API keys and wallet addresses**
3. **Set up `.env` file**
4. **I'll help you build the backend automation!**

Once you have everything, I can help you build the scripts to:
- Monitor trades
- Claim fees automatically
- Distribute to winners
- Run 24/7

Let me know when you have your API keys and wallets ready! 🚀

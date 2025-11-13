import type { Express } from "express";
import { storage } from "./storage";
import { Connection, PublicKey, SystemProgram, Transaction, Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js';
import bs58 from 'bs58';

const HELIUS_RPC = `https://mainnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`;

// Standalone function to get treasury balance without needing monitor
async function getTreasuryBalance(): Promise<number> {
  try {
    const privateKeyString = process.env.TREASURY_PRIVATE_KEY;
    if (!privateKeyString) return 0;

    const connection = new Connection(HELIUS_RPC, 'confirmed');
    const treasuryKeypair = Keypair.fromSecretKey(bs58.decode(privateKeyString));
    const balance = await connection.getBalance(treasuryKeypair.publicKey);
    return balance / LAMPORTS_PER_SOL;
  } catch (error) {
    console.error('Error fetching treasury balance:', error);
    return 0;
  }
}

export function registerRoutes(app: Express): void {
  app.post("/api/test-payment", async (req, res) => {
    try {
      const { recipient, amount } = req.body;
      
      if (!recipient || !amount) {
        return res.status(400).json({ message: "Missing recipient or amount" });
      }

      // Initialize treasury wallet
      const privateKeyString = process.env.TREASURY_PRIVATE_KEY;
      if (!privateKeyString) {
        return res.status(500).json({ message: "Treasury wallet not configured" });
      }

      const connection = new Connection(HELIUS_RPC, 'confirmed');
      const treasuryKeypair = Keypair.fromSecretKey(bs58.decode(privateKeyString));
      const recipientPubkey = new PublicKey(recipient);

      console.log(`💸 TEST: Sending ${amount} SOL from treasury to ${recipient}...`);

      // Create and send transaction
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: treasuryKeypair.publicKey,
          toPubkey: recipientPubkey,
          lamports: Math.floor(amount * LAMPORTS_PER_SOL),
        })
      );

      const signature = await connection.sendTransaction(transaction, [treasuryKeypair]);
      await connection.confirmTransaction(signature, 'confirmed');

      console.log(`✅ TEST: Payment successful! Signature: ${signature}`);

      res.json({
        success: true,
        signature,
        explorerUrl: `https://solscan.io/tx/${signature}`,
      });
    } catch (error: any) {
      console.error('❌ TEST: Payment failed:', error);
      res.status(500).json({ 
        success: false,
        message: error.message || "Payment failed" 
      });
    }
  });
  app.get("/api/treasury/balance", async (req, res) => {
    try {
      const balance = await getTreasuryBalance();
      res.json({ balance });
    } catch (error) {
      console.error('Error fetching treasury balance:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rounds/current", async (req, res) => {
    try {
      const monitor = (global as any).pumpfunMonitor;
      
      // Return blank data if monitor not initialized
      if (!monitor) {
        const now = new Date();
        const endTime = new Date(now.getTime() + 5 * 60 * 1000);
        
        return res.json({
          round: {
            roundNumber: 1,
            startTime: now.toISOString(),
            endTime: endTime.toISOString(),
            totalVolume: 0,
            feePool: 0,
            status: 'pending',
          },
          leaderboard: [],
          intermission: null,
        });
      }

      // Check if we're in intermission
      const intermissionStatus = monitor.getIntermissionStatus();
      if (intermissionStatus.isIntermission && intermissionStatus.lastCompletedRoundNumber) {
        const lastRound = await storage.getRound(intermissionStatus.lastCompletedRoundNumber);
        const winners = await storage.getRoundWinners(intermissionStatus.lastCompletedRoundNumber);
        
        return res.json({
          round: {
            roundNumber: intermissionStatus.lastCompletedRoundNumber,
            startTime: lastRound?.startTime || new Date().toISOString(),
            endTime: lastRound?.endTime || new Date().toISOString(),
            totalVolume: parseFloat(lastRound?.totalVolume || '0'),
            feePool: parseFloat(lastRound?.feePool || '0'),
            status: 'intermission',
          },
          leaderboard: [],
          intermission: {
            isActive: true,
            endTime: intermissionStatus.intermissionEndTime,
            winners: winners.map(w => ({
              rank: w.rank,
              wallet: w.walletAddress,
              volume: parseFloat(w.volume),
              reward: parseFloat(w.rewardAmount),
              paid: w.paid === 1,
            })),
          },
        });
      }

      const round = await storage.getCurrentRound();
      
      if (!round) {
        const now = new Date();
        const endTime = new Date(now.getTime() + 5 * 60 * 1000);
        
        return res.json({
          round: {
            roundNumber: 1,
            startTime: now.toISOString(),
            endTime: endTime.toISOString(),
            totalVolume: 0,
            feePool: 0,
            status: 'pending',
          },
          leaderboard: [],
        });
      }

      const leaderboard = await storage.getTopTraders(round.roundNumber, 10);
      const totalVolume = parseFloat(round.totalVolume) || 0;
      const feePool = parseFloat(round.feePool) || 0;
      
      const payoutPool = feePool * 0.9;
      
      const leaderboardWithRewards = leaderboard.map((trader, index) => {
        const traderVolume = parseFloat(trader.volume) || 0;
        const volumePercent = totalVolume > 0 ? (traderVolume / totalVolume) * 100 : 0;
        const expectedReward = totalVolume > 0 ? (traderVolume / totalVolume) * payoutPool : 0;
        
        return {
          rank: index + 1,
          wallet: trader.walletAddress,
          volume: traderVolume,
          poolPercent: volumePercent,
          reward: expectedReward,
        };
      });

      res.json({
        round: {
          roundNumber: round.roundNumber,
          startTime: round.startTime,
          endTime: round.endTime,
          totalVolume: parseFloat(round.totalVolume),
          feePool: parseFloat(round.feePool),
          status: round.status,
        },
        leaderboard: leaderboardWithRewards,
        intermission: null,
      });
    } catch (error) {
      console.error('Error fetching current round:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rounds/history", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const roundsWithWinners = await storage.getAllRoundWinners(limit);

      const formatted = roundsWithWinners.map(round => ({
        roundNumber: round.roundNumber,
        completedAt: round.endTime,
        totalVolume: parseFloat(round.totalVolume),
        feePool: parseFloat(round.feePool),
        winners: round.winners.map(w => ({
          rank: w.rank,
          wallet: w.walletAddress,
          volume: parseFloat(w.volume),
          reward: parseFloat(w.rewardAmount),
        })),
      }));

      res.json(formatted);
    } catch (error) {
      console.error('Error fetching history:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rounds/:roundNumber", async (req, res) => {
    try {
      const roundNumber = parseInt(req.params.roundNumber);
      const round = await storage.getRound(roundNumber);

      if (!round) {
        return res.status(404).json({ message: "Round not found" });
      }

      const winners = await storage.getRoundWinners(round.roundNumber);

      res.json({
        roundNumber: round.roundNumber,
        startTime: round.startTime,
        endTime: round.endTime,
        totalVolume: parseFloat(round.totalVolume),
        feePool: parseFloat(round.feePool),
        status: round.status,
        winners: winners.map(w => ({
          rank: w.rank,
          wallet: w.walletAddress,
          volume: parseFloat(w.volume),
          reward: parseFloat(w.rewardAmount),
          paid: w.paid === 1,
        })),
      });
    } catch (error) {
      console.error('Error fetching round:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
}

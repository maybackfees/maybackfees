import { Connection, PublicKey, Keypair, SystemProgram, Transaction } from '@solana/web3.js';
import { storage } from '../storage';
import bs58 from 'bs58';

// TODO: Set the PUMPFUN_TOKEN_ADDRESS environment variable with the contract address to track
const PUMPFUN_TOKEN = process.env.PUMPFUN_TOKEN_ADDRESS || 'PASTE_CONTRACT_ADDRESS_HERE';
const HELIUS_RPC = `https://mainnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`;
const ROUND_DURATION_MS = 5 * 60 * 1000; // 5 minutes
const PAYOUT_PERCENTAGE = 0.9; // Pay out 90% of fee pool, reserve 10% for transaction fees

interface ParsedSwap {
  walletAddress: string;
  volumeSOL: number;
}

export class PumpfunMonitor {
  private connection: Connection;
  private currentRoundNumber = 1;
  private roundStartTime: Date | null = null;
  private roundTimerInterval: NodeJS.Timeout | null = null;
  private treasuryKeypair: Keypair | null = null;
  private isIntermission = false;
  private intermissionEndTime: Date | null = null;
  private lastCompletedRoundNumber: number | null = null;

  constructor() {
    this.connection = new Connection(HELIUS_RPC, 'confirmed');
    this.initializeTreasuryWallet();
  }
  
  getIntermissionStatus() {
    return {
      isIntermission: this.isIntermission,
      intermissionEndTime: this.intermissionEndTime,
      lastCompletedRoundNumber: this.lastCompletedRoundNumber,
    };
  }

  private initializeTreasuryWallet() {
    try {
      const privateKeyString = process.env.TREASURY_PRIVATE_KEY;
      if (!privateKeyString) {
        console.warn('⚠️  TREASURY_PRIVATE_KEY not set - automatic payouts disabled');
        return;
      }

      const privateKeyBytes = bs58.decode(privateKeyString);
      this.treasuryKeypair = Keypair.fromSecretKey(privateKeyBytes);
      console.log(`💰 Treasury wallet initialized: ${this.treasuryKeypair.publicKey.toString()}`);
    } catch (error) {
      console.error('❌ Failed to initialize treasury wallet:', error);
    }
  }

  async getTreasuryBalance(): Promise<number> {
    if (!this.treasuryKeypair) return 0;
    try {
      const balance = await this.connection.getBalance(this.treasuryKeypair.publicKey);
      return balance / 1e9; // Convert lamports to SOL
    } catch (error) {
      console.error('Error fetching treasury balance:', error);
      return 0;
    }
  }

  async initialize() {
    console.log('🚀 Initializing Pumpfun Monitor...');
    console.log(`📊 Monitoring token: ${PUMPFUN_TOKEN}`);
    
    const initialDelay = await this.recoverOrStartRound();
    this.startRoundTimer(initialDelay);
    await this.subscribeToTransactions();
  }

  private async recoverOrStartRound(): Promise<number | undefined> {
    const activeRound = await storage.getCurrentRound();
    
    if (activeRound) {
      this.currentRoundNumber = activeRound.roundNumber;
      this.roundStartTime = new Date(activeRound.startTime);
      
      const now = new Date();
      const endTime = new Date(activeRound.endTime);
      
      if (now >= endTime) {
        console.log(`⏰ Active round ${this.currentRoundNumber} expired, finalizing...`);
        await this.finalizeRound();
        this.currentRoundNumber++;
        await this.startNewRound();
        return undefined;
      } else {
        const timeLeftMs = endTime.getTime() - now.getTime();
        const timeLeftSec = Math.floor(timeLeftMs / 1000);
        console.log(`🔄 Recovered Round #${this.currentRoundNumber}`);
        console.log(`⏰ ${timeLeftSec}s remaining until finalization`);
        return timeLeftMs;
      }
    } else {
      const lastCompleted = await storage.getCompletedRounds(1);
      if (lastCompleted.length > 0) {
        this.currentRoundNumber = lastCompleted[0].roundNumber + 1;
      }
      await this.startNewRound();
      return undefined;
    }
  }

  private async startNewRound() {
    const now = new Date();
    const endTime = new Date(now.getTime() + ROUND_DURATION_MS);

    this.roundStartTime = now;

    const round = await storage.createRound({
      roundNumber: this.currentRoundNumber,
      startTime: now,
      endTime: endTime,
      totalVolume: "0",
      feePool: "0",
      status: "active",
    });

    console.log(`✨ Started Round #${this.currentRoundNumber}`);
    console.log(`⏰ Will end at: ${endTime.toLocaleTimeString()}`);
  }

  private startRoundTimer(initialDelay?: number) {
    if (this.roundTimerInterval) {
      clearInterval(this.roundTimerInterval);
    }
    
    const scheduleNextFinalization = (delay: number) => {
      setTimeout(async () => {
        try {
          await this.finalizeRound();
          
          // Start 30-second intermission
          this.isIntermission = true;
          this.intermissionEndTime = new Date(Date.now() + 30000);
          this.lastCompletedRoundNumber = this.currentRoundNumber;
          console.log(`⏸️  Entering 30-second intermission...`);
          
          // Wait 30 seconds for payments to process
          setTimeout(async () => {
            this.isIntermission = false;
            this.intermissionEndTime = null;
            this.currentRoundNumber++;
            await this.startNewRound();
            
            // Schedule next round
            scheduleNextFinalization(ROUND_DURATION_MS);
          }, 30000); // 30 seconds
        } catch (error) {
          console.error('❌ Error in round finalization:', error);
        }
      }, delay);
    };
    
    if (initialDelay !== undefined) {
      scheduleNextFinalization(initialDelay);
    } else {
      this.roundTimerInterval = setInterval(async () => {
        try {
          await this.finalizeRound();
          this.currentRoundNumber++;
          await this.startNewRound();
        } catch (error) {
          console.error('❌ Error in round finalization:', error);
        }
      }, ROUND_DURATION_MS);
    }
  }

  private async finalizeRound() {
    console.log(`🏁 Finalizing Round #${this.currentRoundNumber}...`);

    const currentRound = await storage.getRound(this.currentRoundNumber);
    if (!currentRound) {
      console.error('❌ Current round not found');
      return;
    }

    const topTraders = await storage.getTopTraders(this.currentRoundNumber, 10);
    
    if (topTraders.length === 0) {
      console.log('⚠️  No traders in this round');
      await storage.updateRound(this.currentRoundNumber, { status: 'completed' });
      return;
    }

    const feePool = parseFloat(currentRound.feePool);
    const totalVolume = parseFloat(currentRound.totalVolume);
    const payoutPool = feePool * PAYOUT_PERCENTAGE;

    for (let i = 0; i < topTraders.length; i++) {
      const trader = topTraders[i];
      const volumePercent = totalVolume > 0 ? parseFloat(trader.volume) / totalVolume : 0;
      const reward = payoutPool * volumePercent;

      await storage.createRoundWinner({
        roundId: currentRound.id,
        walletAddress: trader.walletAddress,
        rank: i + 1,
        volume: trader.volume,
        rewardAmount: reward.toString(),
        transactionSignature: null,
        paid: 0,
      });
    }

    await storage.updateRound(this.currentRoundNumber, { status: 'completed' });

    console.log(`✅ Round #${this.currentRoundNumber} finalized`);
    console.log(`💰 Total Volume: ${currentRound.totalVolume} SOL`);
    console.log(`🎁 Fee Pool: ${currentRound.feePool} SOL (${payoutPool.toFixed(4)} SOL for payouts)`);
    console.log(`🏆 Winners: ${topTraders.length}`);

    if (this.treasuryKeypair) {
      await this.distributeRewards(this.currentRoundNumber);
    } else {
      console.warn('⚠️  Skipping automatic payouts - treasury wallet not configured');
    }
  }

  private async distributeRewards(roundNumber: number) {
    console.log(`💸 Starting automatic reward distribution for Round #${roundNumber}...`);
    
    const winners = await storage.getRoundWinners(roundNumber);
    if (winners.length === 0) return;

    let successCount = 0;
    let failCount = 0;

    for (const winner of winners) {
      try {
        const rewardSOL = parseFloat(winner.rewardAmount);
        
        // Send only 90% of calculated reward to account for transaction fees
        const actualPayoutSOL = rewardSOL * 0.9;
        
        if (actualPayoutSOL < 0.001) {
          console.log(`⏭️  Skipping ${winner.walletAddress.slice(0, 8)}... (payout too small: ${actualPayoutSOL.toFixed(6)} SOL)`);
          continue;
        }

        const recipientPubkey = new PublicKey(winner.walletAddress);
        const lamports = Math.floor(actualPayoutSOL * 1e9);

        const transaction = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: this.treasuryKeypair!.publicKey,
            toPubkey: recipientPubkey,
            lamports,
          })
        );

        const signature = await this.connection.sendTransaction(transaction, [this.treasuryKeypair!]);
        await this.connection.confirmTransaction(signature, 'confirmed');

        await storage.updateRoundWinner(winner.id, {
          transactionSignature: signature,
          paid: 1,
        });

        console.log(`✅ Paid ${actualPayoutSOL.toFixed(6)} SOL to ${winner.walletAddress.slice(0, 8)}... (rank #${winner.rank}, 90% of ${rewardSOL.toFixed(6)} SOL)`);
        successCount++;

      } catch (error) {
        console.error(`❌ Failed to pay ${winner.walletAddress.slice(0, 8)}...:`, error);
        failCount++;
      }
    }

    console.log(`💸 Payout complete: ${successCount} successful, ${failCount} failed`);
  }

  private async subscribeToTransactions() {
    console.log('👂 Listening for Pump.fun swaps...');

    try {
      const tokenPubkey = new PublicKey(PUMPFUN_TOKEN);
      
      this.connection.onLogs(
        tokenPubkey,
        async (logs) => {
          try {
            const swap = await this.parseSwapFromLogs(logs);
            if (swap) {
              await this.recordTrade(swap);
            }
          } catch (err) {
            console.error('Error parsing swap:', err);
          }
        },
        'confirmed'
      );

      console.log('✅ Successfully subscribed to token logs');
    } catch (error) {
      console.error('❌ Failed to subscribe to transactions:', error);
      
      console.log('⚠️  Running in demo mode with simulated trades');
      this.startDemoMode();
    }
  }

  private async parseSwapFromLogs(logs: any): Promise<ParsedSwap | null> {
    try {
      const signature = logs.signature;
      
      const tx = await this.connection.getParsedTransaction(signature, {
        maxSupportedTransactionVersion: 0,
      });

      if (!tx?.meta) return null;

      const preBalances = tx.meta.preBalances;
      const postBalances = tx.meta.postBalances;
      const accountKeys = tx.transaction.message.accountKeys;

      for (let i = 0; i < accountKeys.length; i++) {
        const balanceChange = Math.abs(postBalances[i] - preBalances[i]) / 1e9;
        
        if (balanceChange > 0.001) {
          return {
            walletAddress: accountKeys[i].pubkey.toString(),
            volumeSOL: balanceChange,
          };
        }
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  private async recordTrade(swap: ParsedSwap) {
    const currentRound = await storage.getCurrentRound();
    if (!currentRound) {
      console.warn(`⚠️  No active round found for trade from ${swap.walletAddress.slice(0, 8)}...`);
      return;
    }

    await storage.upsertTradeVolume({
      roundId: currentRound.id,
      walletAddress: swap.walletAddress,
      volume: swap.volumeSOL.toString(),
      tradeCount: 1,
    });

    await storage.incrementRoundVolume(currentRound.roundNumber, swap.volumeSOL);

    console.log(`📈 Trade recorded: ${swap.walletAddress.slice(0, 8)}... | ${swap.volumeSOL.toFixed(4)} SOL`);
  }

  private startDemoMode() {
    const demoWallets = [
      '8xJf92Qa', '3PfLh77C', 'Fk9D0zLs', '7mNx3kPw', '2vBq8rTy',
      '5hWm1sKn', '9cXt4pLr', '4jYv7mBx', '1nZk3qWp', '6rDm5tHc'
    ];

    setInterval(async () => {
      const randomWallet = demoWallets[Math.floor(Math.random() * demoWallets.length)];
      const randomVolume = Math.random() * 10 + 0.1;

      await this.recordTrade({
        walletAddress: randomWallet,
        volumeSOL: randomVolume,
      });
    }, 5000);

    console.log('🎮 Demo mode: Simulating trades every 5 seconds');
  }
}

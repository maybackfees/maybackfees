import { 
  type User, 
  type InsertUser,
  type Round,
  type InsertRound,
  type TradeVolume,
  type InsertTradeVolume,
  type RoundWinner,
  type InsertRoundWinner,
  users,
  rounds,
  tradeVolumes,
  roundWinners,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCurrentRound(): Promise<Round | undefined>;
  getRound(roundNumber: number): Promise<Round | undefined>;
  createRound(round: InsertRound): Promise<Round>;
  updateRound(roundNumber: number, updates: Partial<Round>): Promise<Round | undefined>;
  incrementRoundVolume(roundNumber: number, volumeToAdd: number): Promise<Round | undefined>;
  getCompletedRounds(limit: number): Promise<Round[]>;
  
  getTradeVolumes(roundNumber: number): Promise<TradeVolume[]>;
  getTopTraders(roundNumber: number, limit: number): Promise<TradeVolume[]>;
  upsertTradeVolume(tradeVolume: InsertTradeVolume): Promise<TradeVolume>;
  
  getRoundWinners(roundNumber: number): Promise<RoundWinner[]>;
  createRoundWinner(winner: InsertRoundWinner): Promise<RoundWinner>;
  updateRoundWinner(id: number, updates: Partial<RoundWinner>): Promise<RoundWinner | undefined>;
  getAllRoundWinners(limit: number): Promise<Array<Round & { winners: RoundWinner[] }>>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getCurrentRound(): Promise<Round | undefined> {
    const result = await db.select().from(rounds).where(eq(rounds.status, 'active')).limit(1);
    return result[0];
  }

  async getRound(roundNumber: number): Promise<Round | undefined> {
    const result = await db.select().from(rounds).where(eq(rounds.roundNumber, roundNumber)).limit(1);
    return result[0];
  }

  async createRound(insertRound: InsertRound): Promise<Round> {
    const result = await db.insert(rounds).values(insertRound).returning();
    return result[0];
  }

  async updateRound(roundNumber: number, updates: Partial<Round>): Promise<Round | undefined> {
    const result = await db
      .update(rounds)
      .set(updates)
      .where(eq(rounds.roundNumber, roundNumber))
      .returning();
    return result[0];
  }

  async incrementRoundVolume(roundNumber: number, volumeToAdd: number): Promise<Round | undefined> {
    const result = await db
      .update(rounds)
      .set({
        totalVolume: sql`(CAST(${rounds.totalVolume} AS DECIMAL) + ${volumeToAdd})::text`,
        feePool: sql`(CAST(${rounds.feePool} AS DECIMAL) + ${volumeToAdd * 0.01})::text`,
      })
      .where(eq(rounds.roundNumber, roundNumber))
      .returning();
    return result[0];
  }

  async getCompletedRounds(limit: number): Promise<Round[]> {
    return await db
      .select()
      .from(rounds)
      .where(eq(rounds.status, 'completed'))
      .orderBy(desc(rounds.roundNumber))
      .limit(limit);
  }

  async getTradeVolumes(roundNumber: number): Promise<TradeVolume[]> {
    const round = await this.getRound(roundNumber);
    if (!round) return [];
    
    return await db
      .select()
      .from(tradeVolumes)
      .where(eq(tradeVolumes.roundId, round.id));
  }

  async getTopTraders(roundNumber: number, limit: number): Promise<TradeVolume[]> {
    const round = await this.getRound(roundNumber);
    if (!round) return [];
    
    return await db
      .select()
      .from(tradeVolumes)
      .where(eq(tradeVolumes.roundId, round.id))
      .orderBy(sql`CAST(${tradeVolumes.volume} AS DECIMAL) DESC`)
      .limit(limit);
  }

  async upsertTradeVolume(insertTradeVolume: InsertTradeVolume): Promise<TradeVolume> {
    const result = await db
      .insert(tradeVolumes)
      .values(insertTradeVolume)
      .onConflictDoUpdate({
        target: [tradeVolumes.roundId, tradeVolumes.walletAddress],
        set: {
          volume: sql`(CAST(${tradeVolumes.volume} AS DECIMAL) + CAST(excluded.volume AS DECIMAL))::text`,
          tradeCount: sql`${tradeVolumes.tradeCount} + excluded.trade_count`,
        },
      })
      .returning();
    return result[0];
  }

  async getRoundWinners(roundNumber: number): Promise<RoundWinner[]> {
    const round = await this.getRound(roundNumber);
    if (!round) return [];
    
    return await db
      .select()
      .from(roundWinners)
      .where(eq(roundWinners.roundId, round.id))
      .orderBy(roundWinners.rank);
  }

  async createRoundWinner(insertWinner: InsertRoundWinner): Promise<RoundWinner> {
    const result = await db.insert(roundWinners).values(insertWinner).returning();
    return result[0];
  }

  async updateRoundWinner(id: number, updates: Partial<RoundWinner>): Promise<RoundWinner | undefined> {
    const result = await db
      .update(roundWinners)
      .set(updates)
      .where(eq(roundWinners.id, id))
      .returning();
    return result[0];
  }

  async getAllRoundWinners(limit: number): Promise<Array<Round & { winners: RoundWinner[] }>> {
    const completedRounds = await this.getCompletedRounds(limit);
    
    const results = await Promise.all(
      completedRounds.map(async (round) => {
        const winners = await db
          .select()
          .from(roundWinners)
          .where(eq(roundWinners.roundId, round.id))
          .orderBy(roundWinners.rank);
        
        return {
          ...round,
          winners,
        };
      })
    );
    
    return results;
  }
}

export const storage = new DbStorage();

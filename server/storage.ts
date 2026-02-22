import { db } from "./db";
import { transactions, type Transaction, type InsertTransaction } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransactionById(id: number, updates: Partial<Transaction>): Promise<Transaction | undefined>;
  updateTransactionByMerchantRequestId(merchantRequestId: string, updates: Partial<Transaction>): Promise<Transaction | undefined>;
  getTransactions(): Promise<Transaction[]>;
}

export class DatabaseStorage implements IStorage {
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [created] = await db.insert(transactions).values(transaction).returning();
    return created;
  }

  async updateTransactionById(id: number, updates: Partial<Transaction>): Promise<Transaction | undefined> {
    const [updated] = await db.update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();
    return updated;
  }

  async updateTransactionByMerchantRequestId(merchantRequestId: string, updates: Partial<Transaction>): Promise<Transaction | undefined> {
    const [updated] = await db.update(transactions)
      .set(updates)
      .where(eq(transactions.merchantRequestId, merchantRequestId))
      .returning();
    return updated;
  }

  async getTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions).orderBy(desc(transactions.createdAt));
  }
}

export const storage = new DatabaseStorage();

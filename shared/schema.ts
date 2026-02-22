import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  phoneNumber: text("phone_number").notNull(),
  amount: integer("amount").notNull(),
  merchantRequestId: text("merchant_request_id"),
  checkoutRequestId: text("checkout_request_id"),
  status: text("status").notNull().default("pending"), // pending, success, failed
  resultDesc: text("result_desc"),
  receiptNumber: text("receipt_number"), // MPesa receipt
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  merchantRequestId: true,
  checkoutRequestId: true,
  status: true,
  resultDesc: true,
  receiptNumber: true,
  createdAt: true,
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

// STK Push request schema
export const stkPushRequestSchema = z.object({
  phoneNumber: z.string().regex(/^254[0-9]{9}$/, "Phone number must start with 254 and have 12 digits"),
  amount: z.coerce.number().positive("Amount must be positive"),
});

export type StkPushRequest = z.infer<typeof stkPushRequestSchema>;
export type TransactionResponse = Transaction;
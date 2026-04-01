import { pgTable, serial, timestamp, varchar, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export const feesTable = pgTable("fees", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => studentsTable.id).notNull(),
  feeType: varchar("fee_type", { length: 100 }).notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: varchar("due_date", { length: 20 }).notNull(),
  paidDate: varchar("paid_date", { length: 20 }),
  status: varchar("status", { length: 20 }).default("pending"),
  paymentMethod: varchar("payment_method", { length: 50 }),
  receiptNo: varchar("receipt_no", { length: 50 }),
  schoolSlug: varchar("school_slug", { length: 100 }).default("sunrise-academy").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertFeeSchema = createInsertSchema(feesTable).omit({ id: true, createdAt: true });
export type InsertFee = z.infer<typeof insertFeeSchema>;
export type Fee = typeof feesTable.$inferSelect;

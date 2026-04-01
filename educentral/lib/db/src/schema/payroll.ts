import { pgTable, serial, timestamp, varchar, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const payrollTable = pgTable("payroll", {
  id: serial("id").primaryKey(),
  staffName: varchar("staff_name", { length: 200 }).notNull(),
  designation: varchar("designation", { length: 100 }).notNull(),
  department: varchar("department", { length: 100 }).default("Teaching"),
  basicSalary: numeric("basic_salary", { precision: 10, scale: 2 }).notNull(),
  hra: numeric("hra", { precision: 10, scale: 2 }).default("0"),
  da: numeric("da", { precision: 10, scale: 2 }).default("0"),
  pf: numeric("pf", { precision: 10, scale: 2 }).default("0"),
  esi: numeric("esi", { precision: 10, scale: 2 }).default("0"),
  deductions: numeric("deductions", { precision: 10, scale: 2 }).default("0"),
  netSalary: numeric("net_salary", { precision: 10, scale: 2 }).notNull(),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
  status: varchar("status", { length: 20 }).default("pending"),
  paidDate: varchar("paid_date", { length: 20 }),
  schoolSlug: varchar("school_slug", { length: 100 }).default("sunrise-academy").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPayrollSchema = createInsertSchema(payrollTable).omit({ id: true, createdAt: true });
export type InsertPayroll = z.infer<typeof insertPayrollSchema>;
export type Payroll = typeof payrollTable.$inferSelect;

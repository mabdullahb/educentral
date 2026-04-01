import { pgTable, serial, varchar, text, timestamp } from "drizzle-orm/pg-core";

export const demoLeadsTable = pgTable("demo_leads", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  schoolName: varchar("school_name", { length: 200 }).notNull(),
  email: varchar("email", { length: 200 }),
  city: varchar("city", { length: 100 }),
  schoolSize: varchar("school_size", { length: 50 }),
  status: varchar("status", { length: 30 }).default("new"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type DemoLead = typeof demoLeadsTable.$inferSelect;

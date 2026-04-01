import { pgTable, serial, timestamp, varchar, integer, numeric, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export const resultsTable = pgTable("results", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => studentsTable.id).notNull(),
  exam: varchar("exam", { length: 100 }).notNull(),
  subject: varchar("subject", { length: 100 }).notNull(),
  maxMarks: integer("max_marks").notNull(),
  marksObtained: numeric("marks_obtained", { precision: 5, scale: 2 }).notNull(),
  remarks: text("remarks"),
  schoolSlug: varchar("school_slug", { length: 100 }).default("sunrise-academy").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertResultSchema = createInsertSchema(resultsTable).omit({ id: true, createdAt: true });
export type InsertResult = z.infer<typeof insertResultSchema>;
export type Result = typeof resultsTable.$inferSelect;

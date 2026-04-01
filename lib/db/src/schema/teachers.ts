import { pgTable, serial, varchar, timestamp, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const teachersTable = pgTable("teachers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  subject: varchar("subject", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 200 }),
  qualification: varchar("qualification", { length: 200 }),
  experience: varchar("experience", { length: 50 }),
  classAssigned: varchar("class_assigned", { length: 100 }),
  joinDate: varchar("join_date", { length: 20 }),
  status: varchar("status", { length: 20 }).default("active"),
  photo: text("photo"),
  schoolSlug: varchar("school_slug", { length: 100 }).default("sunrise-academy").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTeacherSchema = createInsertSchema(teachersTable).omit({ id: true, createdAt: true });
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type Teacher = typeof teachersTable.$inferSelect;

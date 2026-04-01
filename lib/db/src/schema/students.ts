import { pgTable, text, serial, timestamp, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { classesTable } from "./classes";

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  admissionNo: varchar("admission_no", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  gender: varchar("gender", { length: 10 }).notNull(),
  dateOfBirth: varchar("date_of_birth", { length: 20 }),
  classId: integer("class_id").references(() => classesTable.id).notNull(),
  parentName: varchar("parent_name", { length: 200 }).notNull(),
  parentPhone: varchar("parent_phone", { length: 20 }).notNull(),
  parentEmail: varchar("parent_email", { length: 200 }),
  address: text("address"),
  bloodGroup: varchar("blood_group", { length: 10 }),
  admissionDate: varchar("admission_date", { length: 20 }),
  status: varchar("status", { length: 20 }).default("active"),
  photo: text("photo"),
  schoolSlug: varchar("school_slug", { length: 100 }).default("sunrise-academy").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true, createdAt: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;

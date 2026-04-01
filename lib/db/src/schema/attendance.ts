import { pgTable, serial, timestamp, varchar, integer, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";
import { classesTable } from "./classes";

export const attendanceTable = pgTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => studentsTable.id).notNull(),
  classId: integer("class_id").references(() => classesTable.id).notNull(),
  date: varchar("date", { length: 20 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("present"),
  remarks: text("remarks"),
  schoolSlug: varchar("school_slug", { length: 100 }).default("sunrise-academy").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAttendanceSchema = createInsertSchema(attendanceTable).omit({ id: true, createdAt: true });
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = typeof attendanceTable.$inferSelect;

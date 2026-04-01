import { Router, type IRouter } from "express";
import { db, classesTable, studentsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const classes = await db.select().from(classesTable).orderBy(classesTable.grade);

    const withCounts = await Promise.all(classes.map(async (cls) => {
      const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(studentsTable).where(eq(studentsTable.classId, cls.id));
      return { ...cls, studentCount: Number(count) };
    }));

    res.json(withCounts);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch classes" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, section, grade, classTeacher, board } = req.body;
    const [cls] = await db.insert(classesTable).values({
      name, section: section || "A", grade, classTeacher: classTeacher || null, board: board || "CBSE"
    }).returning();
    res.status(201).json({ ...cls, studentCount: 0 });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to create class" });
  }
});

export default router;

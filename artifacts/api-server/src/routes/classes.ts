import { Router, type IRouter } from "express";
import { db, classesTable, studentsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const classes = await db.select().from(classesTable).orderBy(classesTable.grade);
  
  const withCounts = await Promise.all(classes.map(async (cls) => {
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(studentsTable).where(eq(studentsTable.classId, cls.id));
    return { ...cls, studentCount: Number(count) };
  }));

  res.json(withCounts);
});

router.post("/", async (req, res) => {
  const { name, section, grade, classTeacher, board } = req.body;
  const [cls] = await db.insert(classesTable).values({ name, section, grade, classTeacher, board }).returning();
  res.status(201).json({ ...cls, studentCount: 0 });
});

export default router;

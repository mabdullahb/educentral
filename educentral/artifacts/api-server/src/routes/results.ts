import { Router, type IRouter } from "express";
import { db, resultsTable, studentsTable, classesTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";

const router: IRouter = Router();

function getSchoolSlug(req: any): string {
  const su = req.session?.user;
  if (su?.schoolSlug) return su.schoolSlug;
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    try {
      const p = JSON.parse(Buffer.from(auth.slice(7), "base64").toString());
      return p.schoolSlug || "sunrise-academy";
    } catch {}
  }
  return "sunrise-academy";
}

function getGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 75) return "A";
  if (percentage >= 60) return "B";
  if (percentage >= 45) return "C";
  if (percentage >= 33) return "D";
  return "F";
}

router.get("/", async (req, res) => {
  try {
    const { classId, studentId, exam } = req.query;
    const slug = getSchoolSlug(req);

    const results = await db.select({
      id: resultsTable.id,
      studentId: resultsTable.studentId,
      studentName: studentsTable.name,
      className: sql<string>`${classesTable.name} || ' ' || ${classesTable.section}`,
      exam: resultsTable.exam,
      subject: resultsTable.subject,
      maxMarks: resultsTable.maxMarks,
      marksObtained: resultsTable.marksObtained,
      remarks: resultsTable.remarks,
    }).from(resultsTable)
      .leftJoin(studentsTable, eq(resultsTable.studentId, studentsTable.id))
      .leftJoin(classesTable, eq(studentsTable.classId, classesTable.id))
      .where(eq(resultsTable.schoolSlug, slug));

    let filtered = results;
    if (studentId) filtered = filtered.filter(r => r.studentId === Number(studentId));
    if (exam) filtered = filtered.filter(r => r.exam === String(exam));
    if (classId) {
      const students = await db.select().from(studentsTable)
        .where(and(eq(studentsTable.classId, Number(classId)), eq(studentsTable.schoolSlug, slug)));
      const ids = students.map(s => s.id);
      filtered = filtered.filter(r => ids.includes(r.studentId));
    }

    const withGrades = filtered.map(r => {
      const marks = Number(r.marksObtained);
      const pct = Math.round((marks / r.maxMarks) * 100);
      return { ...r, marksObtained: marks, percentage: pct, grade: getGrade(pct) };
    });

    res.json(withGrades);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch results" });
  }
});

router.post("/", async (req, res) => {
  try {
    const slug = getSchoolSlug(req);
    const { studentId, exam, subject, maxMarks, marksObtained, remarks } = req.body;
    const [result] = await db.insert(resultsTable).values({
      studentId, exam, subject, maxMarks, marksObtained: String(marksObtained),
      remarks: remarks || null, schoolSlug: slug
    }).returning();
    const marks = Number(result.marksObtained);
    const pct = Math.round((marks / result.maxMarks) * 100);
    res.status(201).json({ ...result, marksObtained: marks, percentage: pct, grade: getGrade(pct) });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to save result" });
  }
});

export default router;

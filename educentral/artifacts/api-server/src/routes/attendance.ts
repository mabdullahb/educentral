import { Router, type IRouter } from "express";
import { db, attendanceTable, studentsTable, classesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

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

router.get("/", async (req, res) => {
  try {
    const { classId, date, studentId } = req.query;
    const slug = getSchoolSlug(req);

    const records = await db.select({
      id: attendanceTable.id,
      studentId: attendanceTable.studentId,
      studentName: studentsTable.name,
      classId: attendanceTable.classId,
      date: attendanceTable.date,
      status: attendanceTable.status,
      remarks: attendanceTable.remarks,
    }).from(attendanceTable)
      .leftJoin(studentsTable, eq(attendanceTable.studentId, studentsTable.id))
      .where(eq(attendanceTable.schoolSlug, slug));

    let filtered = records;
    if (classId) filtered = filtered.filter(r => r.classId === Number(classId));
    if (date) filtered = filtered.filter(r => r.date === String(date));
    if (studentId) filtered = filtered.filter(r => r.studentId === Number(studentId));

    res.json(filtered);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch attendance" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { classId, date, records } = req.body;
    const slug = getSchoolSlug(req);

    await db.delete(attendanceTable).where(
      and(
        eq(attendanceTable.classId, classId),
        eq(attendanceTable.date, date),
        eq(attendanceTable.schoolSlug, slug)
      )
    );

    if (records && records.length > 0) {
      await db.insert(attendanceTable).values(
        records.map((r: any) => ({
          studentId: r.studentId,
          classId,
          date,
          status: r.status,
          remarks: r.remarks || null,
          schoolSlug: slug,
        }))
      );
    }

    res.json({ success: true, message: "Attendance saved successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to save attendance" });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const { classId, month, year } = req.query;
    const slug = getSchoolSlug(req);
    const m = month ? Number(month) : new Date().getMonth() + 1;
    const y = year ? Number(year) : new Date().getFullYear();

    const students = await db.select().from(studentsTable)
      .where(
        classId
          ? and(eq(studentsTable.classId, Number(classId)), eq(studentsTable.schoolSlug, slug))
          : eq(studentsTable.schoolSlug, slug)
      );

    const allAttendance = await db.select().from(attendanceTable)
      .where(
        classId
          ? and(eq(attendanceTable.classId, Number(classId)), eq(attendanceTable.schoolSlug, slug))
          : eq(attendanceTable.schoolSlug, slug)
      );

    const summary = students.map(student => {
      const studentAtt = allAttendance.filter(a => {
        const d = new Date(a.date);
        return a.studentId === student.id && d.getMonth() + 1 === m && d.getFullYear() === y;
      });
      const present = studentAtt.filter(a => a.status === "present").length;
      const absent = studentAtt.filter(a => a.status === "absent").length;
      const late = studentAtt.filter(a => a.status === "late").length;
      const total = studentAtt.length;
      return {
        studentId: student.id,
        studentName: student.name,
        totalDays: total,
        present, absent, late,
        percentage: total > 0 ? Math.round((present / total) * 100) : 0,
      };
    });

    res.json(summary);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch attendance summary" });
  }
});

export default router;

import { Router, type IRouter } from "express";
import { db, studentsTable, classesTable } from "@workspace/db";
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

router.get("/", async (req, res) => {
  try {
    const { classId, search } = req.query;
    const slug = getSchoolSlug(req);

    const students = await db.select({
      id: studentsTable.id,
      admissionNo: studentsTable.admissionNo,
      name: studentsTable.name,
      gender: studentsTable.gender,
      dateOfBirth: studentsTable.dateOfBirth,
      classId: studentsTable.classId,
      className: sql<string>`${classesTable.name} || ' ' || ${classesTable.section}`,
      parentName: studentsTable.parentName,
      parentPhone: studentsTable.parentPhone,
      parentEmail: studentsTable.parentEmail,
      address: studentsTable.address,
      bloodGroup: studentsTable.bloodGroup,
      admissionDate: studentsTable.admissionDate,
      status: studentsTable.status,
      photo: studentsTable.photo,
    }).from(studentsTable)
      .leftJoin(classesTable, eq(studentsTable.classId, classesTable.id))
      .where(eq(studentsTable.schoolSlug, slug));

    let filtered = students;
    if (classId) filtered = filtered.filter(s => s.classId === Number(classId));
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.parentName?.toLowerCase().includes(q)
      );
    }
    res.json(filtered);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch students" });
  }
});

router.post("/", async (req, res) => {
  try {
    const slug = getSchoolSlug(req);
    const { admissionNo, name, gender, dateOfBirth, classId, parentName, parentPhone, parentEmail, address, bloodGroup, admissionDate, photo } = req.body;
    const [student] = await db.insert(studentsTable).values({
      admissionNo,
      name,
      gender,
      dateOfBirth: dateOfBirth || null,
      classId,
      parentName,
      parentPhone,
      parentEmail: parentEmail || null,
      address: address || null,
      bloodGroup: bloodGroup || null,
      admissionDate: admissionDate || null,
      photo: photo || null,
      status: "active",
      schoolSlug: slug,
    }).returning();
    const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, classId));
    res.status(201).json({ ...student, className: cls ? `${cls.name} ${cls.section}` : "" });
  } catch (err: any) {
    const msg = err.message || "";
    if (msg.includes("unique") || msg.includes("duplicate") || msg.includes("admission_no")) {
      res.status(409).json({ error: "A student with this admission number already exists." });
    } else if (msg.includes("foreign key") || msg.includes("class_id")) {
      res.status(400).json({ error: "Invalid class selected. Please choose a valid class." });
    } else {
      res.status(500).json({ error: "Failed to add student. Please try again." });
    }
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    const slug = getSchoolSlug(req);
    const [student] = await db.select().from(studentsTable)
      .where(and(eq(studentsTable.id, id), eq(studentsTable.schoolSlug, slug)));
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json(student);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch student" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    const slug = getSchoolSlug(req);
    const { admissionNo, name, gender, dateOfBirth, classId, parentName, parentPhone, parentEmail, address, bloodGroup, admissionDate, photo } = req.body;
    const [student] = await db.update(studentsTable)
      .set({
        admissionNo, name, gender,
        dateOfBirth: dateOfBirth || null,
        classId,
        parentName, parentPhone,
        parentEmail: parentEmail || null,
        address: address || null,
        bloodGroup: bloodGroup || null,
        admissionDate: admissionDate || null,
        photo: photo || null,
      })
      .where(and(eq(studentsTable.id, id), eq(studentsTable.schoolSlug, slug)))
      .returning();
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json(student);
  } catch (err: any) {
    const msg = err.message || "";
    if (msg.includes("unique") || msg.includes("duplicate")) {
      res.status(409).json({ error: "A student with this admission number already exists." });
    } else {
      res.status(500).json({ error: "Failed to update student. Please try again." });
    }
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    const slug = getSchoolSlug(req);
    await db.delete(studentsTable).where(and(eq(studentsTable.id, id), eq(studentsTable.schoolSlug, slug)));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to delete student" });
  }
});

export default router;

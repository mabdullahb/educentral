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
});

router.post("/", async (req, res) => {
  const slug = getSchoolSlug(req);
  const { admissionNo, name, gender, dateOfBirth, classId, parentName, parentPhone, parentEmail, address, bloodGroup, admissionDate, photo } = req.body;
  const [student] = await db.insert(studentsTable).values({
    admissionNo, name, gender, dateOfBirth, classId, parentName, parentPhone,
    parentEmail, address, bloodGroup, admissionDate, photo, status: "active", schoolSlug: slug
  }).returning();
  const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, classId));
  res.status(201).json({ ...student, className: cls ? `${cls.name} ${cls.section}` : "" });
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const slug = getSchoolSlug(req);
  const [student] = await db.select().from(studentsTable)
    .where(and(eq(studentsTable.id, id), eq(studentsTable.schoolSlug, slug)));
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(student);
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const slug = getSchoolSlug(req);
  const { admissionNo, name, gender, dateOfBirth, classId, parentName, parentPhone, parentEmail, address, bloodGroup, admissionDate, photo } = req.body;
  const [student] = await db.update(studentsTable)
    .set({ admissionNo, name, gender, dateOfBirth, classId, parentName, parentPhone, parentEmail, address, bloodGroup, admissionDate, photo })
    .where(and(eq(studentsTable.id, id), eq(studentsTable.schoolSlug, slug)))
    .returning();
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(student);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const slug = getSchoolSlug(req);
  await db.delete(studentsTable).where(and(eq(studentsTable.id, id), eq(studentsTable.schoolSlug, slug)));
  res.json({ success: true });
});

export default router;

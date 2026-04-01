import { Router, type IRouter } from "express";
import { db, teachersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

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
  const slug = getSchoolSlug(req);
  const teachers = await db.select().from(teachersTable)
    .where(eq(teachersTable.schoolSlug, slug))
    .orderBy(teachersTable.name);
  res.json(teachers);
});

router.post("/", async (req, res) => {
  const slug = getSchoolSlug(req);
  const { name, subject, phone, email, qualification, experience, classAssigned, joinDate, photo } = req.body;
  const [teacher] = await db.insert(teachersTable)
    .values({ name, subject, phone, email, qualification, experience, classAssigned, joinDate, photo, status: "active", schoolSlug: slug })
    .returning();
  res.status(201).json(teacher);
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const slug = getSchoolSlug(req);
  const { name, subject, phone, email, qualification, experience, classAssigned, joinDate, photo, status } = req.body;
  const [teacher] = await db.update(teachersTable)
    .set({ name, subject, phone, email, qualification, experience, classAssigned, joinDate, photo, status })
    .where(and(eq(teachersTable.id, id), eq(teachersTable.schoolSlug, slug)))
    .returning();
  if (!teacher) return res.status(404).json({ error: "Teacher not found" });
  res.json(teacher);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const slug = getSchoolSlug(req);
  await db.delete(teachersTable).where(and(eq(teachersTable.id, id), eq(teachersTable.schoolSlug, slug)));
  res.json({ success: true });
});

export default router;

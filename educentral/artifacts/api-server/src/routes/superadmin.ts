import { Router } from "express";
import { db, usersTable, demoLeadsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { Request, Response, NextFunction } from "express";

const router = Router();

const SA_EMAIL = "owner@educentral.in";
const SA_PASSWORD = "EduAdmin@2026!";
const SA_TOKEN = Buffer.from(JSON.stringify({ role: "superadmin", email: SA_EMAIL })).toString("base64");

function requireSA(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const payload = JSON.parse(Buffer.from(auth.slice(7), "base64").toString());
    if (payload.role !== "superadmin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  if (email.toLowerCase().trim() === SA_EMAIL && password === SA_PASSWORD) {
    return res.json({
      token: SA_TOKEN,
      admin: { email: SA_EMAIL, name: "App Owner", role: "superadmin" },
    });
  }
  return res.status(401).json({ error: "Invalid credentials" });
});

router.get("/stats", requireSA, async (_req, res) => {
  try {
    const schools = await db.select().from(usersTable);
    const leads = await db.select().from(demoLeadsTable);
    return res.json({
      totalSchools: schools.length,
      totalLeads: leads.length,
      newLeads: leads.filter(l => l.status === "new").length,
      contactedLeads: leads.filter(l => l.status === "contacted").length,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/schools", requireSA, async (_req, res) => {
  try {
    const schools = await db.select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      schoolName: usersTable.schoolName,
      schoolSlug: usersTable.schoolSlug,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
    }).from(usersTable).orderBy(usersTable.createdAt);
    return res.json(schools);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/schools/:id", requireSA, async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    await db.delete(usersTable).where(eq(usersTable.id, id));
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/leads", requireSA, async (_req, res) => {
  try {
    const leads = await db.select().from(demoLeadsTable).orderBy(demoLeadsTable.createdAt);
    return res.json(leads);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch("/leads/:id", requireSA, async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    const { status, notes } = req.body;
    const update: Partial<{ status: string; notes: string }> = {};
    if (status) update.status = status;
    if (notes !== undefined) update.notes = notes;
    const [updated] = await db.update(demoLeadsTable).set(update).where(eq(demoLeadsTable.id, id)).returning();
    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;

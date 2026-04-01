import { Router } from "express";
import { db, demoLeadsTable } from "@workspace/db";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { name, phone, school, email, city, size } = req.body;
    if (!name || !phone || !school) {
      return res.status(400).json({ error: "Name, phone and school are required" });
    }
    const [lead] = await db.insert(demoLeadsTable).values({
      name,
      phone,
      schoolName: school,
      email: email || null,
      city: city || null,
      schoolSize: size || null,
      status: "new",
    }).returning();
    return res.status(201).json({ success: true, id: lead.id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/", async (_req, res) => {
  try {
    const leads = await db.select().from(demoLeadsTable).orderBy(demoLeadsTable.createdAt);
    return res.json(leads);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    const { status, notes } = req.body;
    const update: Partial<{ status: string; notes: string }> = {};
    if (status) update.status = status;
    if (notes !== undefined) update.notes = notes;
    const { eq } = await import("drizzle-orm");
    const [updated] = await db.update(demoLeadsTable).set(update).where(eq(demoLeadsTable.id, id)).returning();
    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;

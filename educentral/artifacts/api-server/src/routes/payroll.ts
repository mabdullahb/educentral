import { Router, type IRouter } from "express";
import { db, payrollTable } from "@workspace/db";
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

const numFields = (r: any) => ({
  ...r,
  basicSalary: Number(r.basicSalary),
  hra: Number(r.hra),
  da: Number(r.da),
  pf: Number(r.pf),
  esi: Number(r.esi),
  deductions: Number(r.deductions),
  netSalary: Number(r.netSalary),
});

router.get("/", async (req, res) => {
  try {
    const { month, year } = req.query;
    const slug = getSchoolSlug(req);
    const now = new Date();
    const m = month ? Number(month) : now.getMonth() + 1;
    const y = year ? Number(year) : now.getFullYear();

    const records = await db.select().from(payrollTable)
      .where(and(eq(payrollTable.month, m), eq(payrollTable.year, y), eq(payrollTable.schoolSlug, slug)));

    res.json(records.map(numFields));
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch payroll" });
  }
});

router.post("/", async (req, res) => {
  try {
    const slug = getSchoolSlug(req);
    const { staffName, designation, department, basicSalary, hra = 0, da = 0, pf = 0, esi = 0, month, year } = req.body;
    const deductions = Number(pf) + Number(esi);
    const netSalary = Number(basicSalary) + Number(hra) + Number(da) - deductions;

    const [record] = await db.insert(payrollTable).values({
      staffName, designation, department,
      basicSalary: String(basicSalary),
      hra: String(hra), da: String(da),
      pf: String(pf), esi: String(esi),
      deductions: String(deductions),
      netSalary: String(netSalary),
      month, year, status: "pending", schoolSlug: slug
    }).returning();

    res.status(201).json(numFields(record));
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to add payroll record" });
  }
});

router.post("/:id/pay", async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    const slug = getSchoolSlug(req);
    const today = new Date().toISOString().split("T")[0];

    const [record] = await db.update(payrollTable)
      .set({ status: "paid", paidDate: today })
      .where(and(eq(payrollTable.id, id), eq(payrollTable.schoolSlug, slug)))
      .returning();

    if (!record) return res.status(404).json({ error: "Payroll record not found" });
    res.json(numFields(record));
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to mark salary as paid" });
  }
});

export default router;

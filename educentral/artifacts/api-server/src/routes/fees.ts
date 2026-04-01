import { Router, type IRouter } from "express";
import { db, feesTable, studentsTable, classesTable } from "@workspace/db";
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
    const { studentId, status } = req.query;
    const slug = getSchoolSlug(req);

    const fees = await db.select({
      id: feesTable.id,
      studentId: feesTable.studentId,
      studentName: studentsTable.name,
      className: sql<string>`${classesTable.name} || ' ' || ${classesTable.section}`,
      feeType: feesTable.feeType,
      amount: feesTable.amount,
      dueDate: feesTable.dueDate,
      paidDate: feesTable.paidDate,
      status: feesTable.status,
      paymentMethod: feesTable.paymentMethod,
      receiptNo: feesTable.receiptNo,
    }).from(feesTable)
      .leftJoin(studentsTable, eq(feesTable.studentId, studentsTable.id))
      .leftJoin(classesTable, eq(studentsTable.classId, classesTable.id))
      .where(eq(feesTable.schoolSlug, slug));

    let filtered = fees;
    if (studentId) filtered = filtered.filter(f => f.studentId === Number(studentId));
    if (status) filtered = filtered.filter(f => f.status === String(status));

    const today = new Date().toISOString().split("T")[0];
    filtered = filtered.map(f => ({
      ...f,
      amount: Number(f.amount),
      status: f.status === "pending" && f.dueDate && f.dueDate < today ? "overdue" : f.status ?? "pending",
    }));

    res.json(filtered);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch fees" });
  }
});

router.post("/", async (req, res) => {
  try {
    const slug = getSchoolSlug(req);
    const { studentId, feeType, amount, dueDate } = req.body;
    const [fee] = await db.insert(feesTable).values({
      studentId, feeType, amount: String(amount), dueDate, status: "pending", schoolSlug: slug
    }).returning();
    res.status(201).json({ ...fee, amount: Number(fee.amount) });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to add fee record" });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const slug = getSchoolSlug(req);
    const fees = await db.select().from(feesTable).where(eq(feesTable.schoolSlug, slug));
    const today = new Date().toISOString().split("T")[0];

    const totalCollected = fees.filter(f => f.status === "paid").reduce((s, f) => s + Number(f.amount), 0);
    const totalPending = fees.filter(f => f.status === "pending" && f.dueDate && f.dueDate >= today).reduce((s, f) => s + Number(f.amount), 0);
    const totalOverdue = fees.filter(f => f.status !== "paid" && f.dueDate && f.dueDate < today).reduce((s, f) => s + Number(f.amount), 0);
    const total = totalCollected + totalPending + totalOverdue;

    res.json({
      totalCollected, totalPending, totalOverdue,
      collectionRate: total > 0 ? Math.round((totalCollected / total) * 100) : 0,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to fetch fee summary" });
  }
});

router.post("/:id/pay", async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    const slug = getSchoolSlug(req);
    const { paymentMethod, paidDate } = req.body;
    const today = new Date().toISOString().split("T")[0];
    const receiptNo = `RCP${Date.now().toString().slice(-6)}`;
    const [fee] = await db.update(feesTable)
      .set({ status: "paid", paidDate: paidDate || today, paymentMethod, receiptNo })
      .where(and(eq(feesTable.id, id), eq(feesTable.schoolSlug, slug)))
      .returning();
    if (!fee) return res.status(404).json({ error: "Fee record not found" });
    res.json({ ...fee, amount: Number(fee.amount) });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to mark fee as paid" });
  }
});

export default router;

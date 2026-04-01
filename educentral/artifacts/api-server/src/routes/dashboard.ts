import { Router, type IRouter } from "express";
import { db, studentsTable, attendanceTable, feesTable, payrollTable, classesTable, teachersTable, resultsTable } from "@workspace/db";
import { eq, sql, and, gte, desc } from "drizzle-orm";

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

router.get("/stats", async (req, res) => {
  const schoolSlug = getSchoolSlug(req);
  const today = new Date().toISOString().split("T")[0];
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const [students] = await db.select({ count: sql<number>`count(*)` })
    .from(studentsTable)
    .where(and(eq(studentsTable.status, "active"), eq(studentsTable.schoolSlug, schoolSlug)));

  const [teachers] = await db.select({ count: sql<number>`count(*)` })
    .from(teachersTable)
    .where(and(eq(teachersTable.status, "active"), eq(teachersTable.schoolSlug, schoolSlug)));

  const [classes] = await db.select({ count: sql<number>`count(*)` })
    .from(classesTable);

  const todayAttendance = await db.select()
    .from(attendanceTable)
    .where(and(eq(attendanceTable.date, today), eq(attendanceTable.schoolSlug, schoolSlug)));

  const presentToday = todayAttendance.filter(a => a.status === "present").length;
  const attendanceRate = todayAttendance.length > 0
    ? Math.round((presentToday / todayAttendance.length) * 100)
    : 0;

  const allFees = await db.select().from(feesTable)
    .where(eq(feesTable.schoolSlug, schoolSlug));

  const thisMonthFees = allFees.filter(f => {
    const d = new Date(f.dueDate);
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });
  const collected = thisMonthFees.filter(f => f.status === "paid").reduce((s, f) => s + Number(f.amount), 0);
  const pending = thisMonthFees.filter(f => f.status !== "paid").reduce((s, f) => s + Number(f.amount), 0);

  const pendingPayroll = await db.select().from(payrollTable)
    .where(and(eq(payrollTable.status, "pending"), eq(payrollTable.month, month), eq(payrollTable.year, year)));
  const salaryDue = pendingPayroll.reduce((s, p) => s + Number(p.netSalary), 0);

  res.json({
    totalStudents: Number(students.count),
    totalTeachers: Number(teachers.count),
    totalClasses: Number(classes.count),
    attendanceToday: attendanceRate,
    attendanceTodayPresent: presentToday,
    attendanceTodayTotal: todayAttendance.length,
    feesCollectedThisMonth: collected,
    feesPendingThisMonth: pending,
    salaryDue,
  });
});

router.get("/attendance-trend", async (req, res) => {
  const schoolSlug = getSchoolSlug(req);
  const days: { day: string; date: string; present: number; absent: number }[] = [];
  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const records = await db.select()
      .from(attendanceTable)
      .where(and(eq(attendanceTable.date, dateStr), eq(attendanceTable.schoolSlug, schoolSlug)));

    days.push({
      day: dayLabels[d.getDay()],
      date: dateStr,
      present: records.filter(r => r.status === "present").length,
      absent: records.filter(r => r.status !== "present").length,
    });
  }

  res.json(days);
});

router.get("/fee-trend", async (req, res) => {
  const schoolSlug = getSchoolSlug(req);
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const allFees = await db.select().from(feesTable)
    .where(eq(feesTable.schoolSlug, schoolSlug));

  const result = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = d.getMonth() + 1;
    const y = d.getFullYear();

    const monthFees = allFees.filter(f => {
      const fd = new Date(f.dueDate);
      return fd.getMonth() + 1 === m && fd.getFullYear() === y;
    });

    result.push({
      month: months[d.getMonth()],
      collected: monthFees.filter(f => f.status === "paid").reduce((s, f) => s + Number(f.amount), 0),
      due: monthFees.filter(f => f.status !== "paid").reduce((s, f) => s + Number(f.amount), 0),
    });
  }

  res.json(result);
});

router.get("/recent-activity", async (req, res) => {
  const schoolSlug = getSchoolSlug(req);
  const activities: { id: number; type: string; message: string; time: string; icon: string }[] = [];

  const recentStudents = await db.select().from(studentsTable)
    .where(eq(studentsTable.schoolSlug, schoolSlug))
    .orderBy(desc(studentsTable.createdAt))
    .limit(3);

  const recentFees = await db.select().from(feesTable)
    .where(and(eq(feesTable.schoolSlug, schoolSlug), eq(feesTable.status, "paid")))
    .orderBy(desc(feesTable.createdAt))
    .limit(3);

  const todayStr = new Date().toISOString().split("T")[0];
  const recentAttendance = await db.select({ date: attendanceTable.date, classId: attendanceTable.classId, total: sql<number>`count(*)`, present: sql<number>`sum(case when status='present' then 1 else 0 end)` })
    .from(attendanceTable)
    .where(eq(attendanceTable.schoolSlug, schoolSlug))
    .groupBy(attendanceTable.date, attendanceTable.classId)
    .orderBy(desc(attendanceTable.date))
    .limit(3);

  const recentResults = await db.select().from(resultsTable)
    .where(eq(resultsTable.schoolSlug, schoolSlug))
    .orderBy(desc(resultsTable.createdAt))
    .limit(2);

  let id = 1;

  for (const fee of recentFees) {
    const student = recentStudents.find(s => s.id === fee.studentId) ||
      (await db.select().from(studentsTable).where(eq(studentsTable.id, fee.studentId)).limit(1))[0];
    if (student) {
      activities.push({
        id: id++,
        type: "fee",
        message: `${student.name} paid ₹${Number(fee.amount).toLocaleString("en-IN")} ${fee.feeType}`,
        time: timeAgo(fee.createdAt),
        icon: "CreditCard",
      });
    }
  }

  for (const att of recentAttendance) {
    const cls = (await db.select().from(classesTable).where(eq(classesTable.id, att.classId)).limit(1))[0];
    const className = cls ? `Class ${cls.name}` : "a class";
    const pct = att.total > 0 ? Math.round((Number(att.present) / Number(att.total)) * 100) : 0;
    activities.push({
      id: id++,
      type: "attendance",
      message: `${className} attendance marked — ${att.present}/${att.total} present (${pct}%)`,
      time: att.date === todayStr ? "Today" : att.date,
      icon: "CheckCircle",
    });
  }

  for (const s of recentStudents) {
    activities.push({
      id: id++,
      type: "student",
      message: `New student ${s.name} admitted`,
      time: timeAgo(s.createdAt),
      icon: "UserPlus",
    });
  }

  for (const r of recentResults) {
    const student = (await db.select().from(studentsTable).where(eq(studentsTable.id, r.studentId)).limit(1))[0];
    if (student) {
      activities.push({
        id: id++,
        type: "result",
        message: `${r.exam} results entered for ${student.name} — ${r.subject}`,
        time: timeAgo(r.createdAt),
        icon: "FileText",
      });
    }
  }

  activities.sort((a, b) => a.time.localeCompare(b.time));
  res.json(activities.slice(0, 8));
});

function timeAgo(ts: Date | null | undefined): string {
  if (!ts) return "Recently";
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export default router;

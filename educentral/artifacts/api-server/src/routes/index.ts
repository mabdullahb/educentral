import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import classesRouter from "./classes";
import studentsRouter from "./students";
import attendanceRouter from "./attendance";
import feesRouter from "./fees";
import resultsRouter from "./results";
import payrollRouter from "./payroll";
import teachersRouter from "./teachers";
import aiRouter from "./ai";
import demoLeadsRouter from "./demo-leads";
import superadminRouter from "./superadmin";

const router: IRouter = Router();

router.use("/", healthRouter);
router.use("/auth", authRouter);
router.use("/dashboard", dashboardRouter);
router.use("/classes", classesRouter);
router.use("/students", studentsRouter);
router.use("/attendance", attendanceRouter);
router.use("/fees", feesRouter);
router.use("/results", resultsRouter);
router.use("/payroll", payrollRouter);
router.use("/teachers", teachersRouter);
router.use("/ai", aiRouter);
router.use("/demo-leads", demoLeadsRouter);
router.use("/superadmin", superadminRouter);

export default router;

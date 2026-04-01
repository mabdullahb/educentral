import { useState } from "react";
import { Settings as SettingsIcon, School, GraduationCap, Bell, Download, Loader2, BookOpen, ChevronDown, ChevronUp, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";
import { useSchoolSettings } from "@/lib/schoolSettings";
import type { BoardType } from "@/lib/boardConfig";
import { GRADE_SCALES, BOARD_INFO } from "@/lib/boardConfig";

const API = import.meta.env.BASE_URL.replace(/\/$/, "") + "/api";
const getToken = () => localStorage.getItem("educentral_token") || "";
const headers = () => ({ Authorization: `Bearer ${getToken()}` });

async function downloadBackup() {
  const [students, teachers, fees, payroll, results] = await Promise.all([
    fetch(`${API}/students`, { headers: headers() }).then(r => r.json()),
    fetch(`${API}/teachers`, { headers: headers() }).then(r => r.json()),
    fetch(`${API}/fees`, { headers: headers() }).then(r => r.json()),
    fetch(`${API}/payroll`, { headers: headers() }).then(r => r.json()),
    fetch(`${API}/results`, { headers: headers() }).then(r => r.json()),
  ]);
  const wb = XLSX.utils.book_new();
  const stuData = students.map((s: any) => ({ "Admission No": s.admissionNo, "Name": s.name, "Gender": s.gender, "Class": s.className, "Parent Name": s.parentName, "Parent Phone": s.parentPhone, "Blood Group": s.bloodGroup, "Admission Date": s.admissionDate, "Status": s.status }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stuData.length ? stuData : [{ Note: "No students found" }]), "Students");
  const tchData = teachers.map((t: any) => ({ "Name": t.name, "Subject": t.subject, "Phone": t.phone, "Email": t.email, "Qualification": t.qualification, "Experience (yrs)": t.experience, "Class Assigned": t.classAssigned, "Join Date": t.joinDate, "Status": t.status }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(tchData.length ? tchData : [{ Note: "No teachers found" }]), "Teachers");
  const feesData = fees.map((f: any) => ({ "Receipt No": f.receiptNo || "", "Student": f.studentName, "Class": f.className, "Fee Type": f.feeType, "Amount (₹)": f.amount, "Due Date": f.dueDate, "Paid Date": f.paidDate || "", "Status": f.status, "Payment Method": f.paymentMethod || "" }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(feesData.length ? feesData : [{ Note: "No fees found" }]), "Fees");
  const payData = payroll.map((p: any) => ({ "Staff Name": p.staffName, "Designation": p.designation, "Department": p.department, "Basic Salary (₹)": p.basicSalary, "HRA (₹)": p.hra, "DA (₹)": p.da, "PF (₹)": p.pf, "ESI (₹)": p.esi, "Deductions (₹)": p.deductions, "Net Salary (₹)": p.netSalary, "Month": p.month, "Year": p.year, "Status": p.status, "Paid Date": p.paidDate || "" }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(payData.length ? payData : [{ Note: "No payroll found" }]), "Payroll");
  const resData = results.map((r: any) => ({ "Student": r.studentName, "Class": r.className, "Exam": r.exam, "Subject": r.subject, "Max Marks": r.maxMarks, "Marks Obtained": r.marksObtained, "Percentage": r.percentage + "%", "Grade": r.grade, "Remarks": r.remarks || "" }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resData.length ? resData : [{ Note: "No results found" }]), "Results");
  XLSX.writeFile(wb, `EduCentral_Backup_${new Date().toISOString().split("T")[0]}.xlsx`);
}

const BOARDS: BoardType[] = ["CBSE", "ICSE", "State Board"];

export default function Settings() {
  const { settings, update } = useSchoolSettings();
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(true);

  const [form, setForm] = useState({
    schoolName: settings.schoolName,
    board: settings.board,
    city: settings.city,
    phone: settings.phone,
    email: settings.email,
  });
  const [academic, setAcademic] = useState({
    academicStart: settings.academicStart,
    academicEnd: settings.academicEnd,
  });

  const saveSchool = () => {
    update(form);
    toast({ title: "Settings saved", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
  };
  const saveAcademic = () => {
    update(academic);
    toast({ title: "Academic year saved", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
  };
  const handleBackup = async () => {
    setDownloading(true);
    try { await downloadBackup(); } catch (err) { console.error(err); } finally { setDownloading(false); }
  };

  const boardInfo = BOARD_INFO[form.board];
  const gradeScales = GRADE_SCALES[form.board];

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">Manage your school settings and preferences</p>
      </div>

      {/* School Info */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <School className="w-4 h-4 text-slate-500" />
          <h2 className="font-bold text-slate-700 text-sm">School Information</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1 col-span-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">School Name</label>
            <Input value={form.schoolName} onChange={e => setForm(f => ({ ...f, schoolName: e.target.value }))} placeholder="e.g. Sunrise Academy" className="rounded-lg border-slate-200" />
          </div>
          <div className="space-y-1 col-span-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">School Board</label>
            <Select value={form.board} onValueChange={v => setForm(f => ({ ...f, board: v as BoardType }))}>
              <SelectTrigger className="rounded-lg border-slate-200 text-sm h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BOARDS.map(b => (
                  <SelectItem key={b} value={b}>
                    <div>
                      <p className="font-semibold">{b}</p>
                      <p className="text-xs text-slate-400">{BOARD_INFO[b].full}</p>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-400 mt-1">{boardInfo.body}</p>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">City</label>
            <Input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="e.g. Lucknow, UP" className="rounded-lg border-slate-200" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Phone</label>
            <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" className="rounded-lg border-slate-200" />
          </div>
          <div className="space-y-1 col-span-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Email</label>
            <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="admin@school.in" type="email" className="rounded-lg border-slate-200" />
          </div>
        </div>
        <Button onClick={saveSchool} className="bg-[#0d1b3e] text-white rounded-lg px-5 text-sm">Save Changes</Button>
      </div>

      {/* Board & Grading Scale */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <button
          onClick={() => setGradeOpen(o => !o)}
          className="w-full flex items-center justify-between p-5 text-left"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-500" />
            <h2 className="font-bold text-slate-700 text-sm">{form.board} Grading System</h2>
            <span className="text-xs bg-[#0d1b3e]/10 text-[#0d1b3e] px-2 py-0.5 rounded-full font-semibold">Pass: {boardInfo.passPercent}%</span>
          </div>
          {gradeOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {gradeOpen && (
          <div className="px-5 pb-5 space-y-5 border-t border-slate-100 pt-4">
            <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3">
              <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <p className="text-xs text-blue-700">{boardInfo.full} — {boardInfo.body}</p>
            </div>

            {gradeScales.map((scale, i) => (
              <div key={i}>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">{scale.label}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {scale.grades.map(g => (
                    <div key={g.grade} className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-lg px-3 py-1.5">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${g.color}`}>{g.grade}</span>
                      <span className="text-xs text-slate-500">{g.range}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Academic Year */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <GraduationCap className="w-4 h-4 text-slate-500" />
          <h2 className="font-bold text-slate-700 text-sm">Academic Year</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Start Date</label>
            <Input type="date" value={academic.academicStart} onChange={e => setAcademic(a => ({ ...a, academicStart: e.target.value }))} className="rounded-lg border-slate-200" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">End Date</label>
            <Input type="date" value={academic.academicEnd} onChange={e => setAcademic(a => ({ ...a, academicEnd: e.target.value }))} className="rounded-lg border-slate-200" />
          </div>
        </div>
        <Button onClick={saveAcademic} className="bg-[#0d1b3e] text-white rounded-lg px-5 text-sm">Save Academic Year</Button>
      </div>

      {/* Data Backup */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Download className="w-4 h-4 text-slate-500" />
          <h2 className="font-bold text-slate-700 text-sm">Data Backup</h2>
        </div>
        <p className="text-sm text-slate-500 mb-4">
          Download a complete Excel backup of all your school data — students, teachers, fees, payroll, and exam results — in a single file.
        </p>
        <div className="bg-[#0d1b3e]/5 border border-[#0d1b3e]/10 rounded-lg p-4 mb-4">
          <p className="text-xs text-slate-600 font-medium mb-1">This backup includes:</p>
          <ul className="text-xs text-slate-500 space-y-0.5 list-disc list-inside">
            <li>All student records (admission, class, parent info)</li>
            <li>All teacher records (subjects, qualifications)</li>
            <li>All fee transactions (paid, pending, overdue)</li>
            <li>Payroll records (salaries, deductions)</li>
            <li>Exam results (marks, {form.board} grades, percentages)</li>
          </ul>
        </div>
        <Button onClick={handleBackup} disabled={downloading} className="bg-[#e8c840] hover:bg-[#d4b430] text-[#0d1b3e] font-semibold rounded-lg px-5 text-sm gap-2">
          {downloading ? <><Loader2 className="w-4 h-4 animate-spin" />Preparing Download...</> : <><Download className="w-4 h-4" />Download Full Backup (Excel)</>}
        </Button>
      </div>

      {/* Notifications */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-slate-500" />
          <h2 className="font-bold text-slate-700 text-sm">Notification Preferences</h2>
        </div>
        {[
          { label: "Attendance alerts", desc: "Get notified when attendance is below 75%" },
          { label: "Fee due reminders", desc: "Automatic reminders for pending fees" },
          { label: "Result published", desc: "When exam results are entered" },
        ].map(n => (
          <div key={n.label} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
            <div>
              <p className="text-sm font-medium text-slate-700">{n.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{n.desc}</p>
            </div>
            <div className="w-10 h-6 bg-[#e8c840] rounded-full relative cursor-pointer">
              <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5 shadow" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

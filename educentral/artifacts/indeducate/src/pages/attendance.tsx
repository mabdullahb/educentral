import { useState, useEffect } from "react";
import { useGetStudents, useGetClasses, useMarkAttendance, useGetAttendanceSummary } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, Users } from "lucide-react";

type AttStatus = "present" | "absent" | "late";
type Tab = "mark" | "report";

export default function Attendance() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("mark");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [classId, setClassId] = useState<string>("");
  const [attendanceData, setAttendanceData] = useState<Record<number, AttStatus>>({});
  const [loadingExisting, setLoadingExisting] = useState(false);

  const { data: classes } = useGetClasses({ request: { headers: getAuthHeaders() } });
  const { data: students, isLoading: studentsLoading } = useGetStudents(
    { classId: classId ? parseInt(classId) : undefined },
    { request: { headers: getAuthHeaders() }, query: { enabled: !!classId } }
  );
  const { data: summary } = useGetAttendanceSummary(
    { classId: classId ? parseInt(classId) : undefined, month: new Date().getMonth() + 1, year: new Date().getFullYear() },
    { request: { headers: getAuthHeaders() }, query: { enabled: !!classId } }
  );
  const markMutation = useMarkAttendance({ request: { headers: getAuthHeaders() } });

  // Load existing attendance whenever class or date changes
  useEffect(() => {
    if (!classId || !date) return;
    setLoadingExisting(true);
    const headers = getAuthHeaders() as Record<string, string>;
    fetch(`/api/attendance?classId=${classId}&date=${date}`, { headers })
      .then(r => r.json())
      .then((records: any[]) => {
        if (Array.isArray(records) && records.length > 0) {
          const map: Record<number, AttStatus> = {};
          records.forEach(r => { map[r.studentId] = r.status as AttStatus; });
          setAttendanceData(map);
        } else {
          setAttendanceData({});
        }
      })
      .catch(() => setAttendanceData({}))
      .finally(() => setLoadingExisting(false));
  }, [classId, date]);

  const setStatus = (id: number, s: AttStatus) => {
    setAttendanceData(prev => ({ ...prev, [id]: s }));
  };

  const handleSave = async () => {
    if (!classId) return;
    const records = students?.map(s => ({
      studentId: s.id,
      status: attendanceData[s.id] || "present",
    })) || [];
    try {
      await markMutation.mutateAsync({ data: { classId: parseInt(classId), date, records } });
      toast({ title: "Attendance saved", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance/summary"] });
    } catch (err: any) {
      toast({ title: "Failed to save", description: err.message, variant: "destructive" });
    }
  };

  const allPresent = () => {
    const map: Record<number, AttStatus> = {};
    students?.forEach(s => { map[s.id] = "present"; });
    setAttendanceData(map);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Attendance</h1>
        <p className="text-sm text-slate-400 mt-0.5">Daily attendance management</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        {(["mark", "report"] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors capitalize ${tab === t ? "border-[#0d1b3e] text-[#0d1b3e]" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {t === "mark" ? "Mark Attendance" : "Report"}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Select value={classId} onValueChange={v => { setClassId(v); }}>
          <SelectTrigger className="w-44 text-sm border-slate-200 rounded-lg">
            <SelectValue placeholder="Select Class" />
          </SelectTrigger>
          <SelectContent>
            {classes?.map(c => (
              <SelectItem key={c.id} value={c.id.toString()}>{c.name}{c.section ? ` - ${c.section}` : ""}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input type="date" value={date} onChange={e => setDate(e.target.value)}
          className="w-44 text-sm border-slate-200 rounded-lg" />
      </div>

      {/* Mark Attendance Tab */}
      {tab === "mark" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {!classId ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <CalendarCheck className="w-12 h-12 mb-3 opacity-20" />
              <p className="font-medium text-slate-500">Select a class to get started</p>
            </div>
          ) : studentsLoading || loadingExisting ? (
            <div className="flex justify-center py-16">
              <div className="w-7 h-7 rounded-full border-2 border-[#e8c840] border-t-transparent animate-spin" />
            </div>
          ) : !students?.length ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <p className="text-sm">No students in this class yet.</p>
            </div>
          ) : (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                    <th className="px-4 py-3 text-left font-medium">Student</th>
                    <th className="px-4 py-3 text-left font-medium">Admission No.</th>
                    <th className="px-4 py-3 text-center font-medium">Present</th>
                    <th className="px-4 py-3 text-center font-medium">Absent</th>
                    <th className="px-4 py-3 text-center font-medium">Late</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => {
                    const status = attendanceData[s.id] || "present";
                    return (
                      <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/40">
                        <td className="px-4 py-3 font-semibold text-slate-800">{s.name}</td>
                        <td className="px-4 py-3 text-slate-500 font-mono text-xs">{s.admissionNo}</td>
                        {(["present", "absent", "late"] as AttStatus[]).map(v => (
                          <td key={v} className="px-4 py-3 text-center">
                            <button onClick={() => setStatus(s.id, v)}
                              className={`w-9 h-9 rounded-lg font-bold text-xs transition-all ${
                                status === v
                                  ? v === "present" ? "bg-emerald-500 text-white shadow-sm"
                                    : v === "absent" ? "bg-red-500 text-white shadow-sm"
                                    : "bg-amber-400 text-white shadow-sm"
                                  : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                              }`}>
                              {v[0].toUpperCase()}
                            </button>
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50/50">
                <button onClick={allPresent} className="text-sm text-slate-500 hover:text-[#0d1b3e] font-medium transition-colors">
                  Mark All Present
                </button>
                <Button onClick={handleSave} disabled={markMutation.isPending}
                  className="bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white rounded-lg px-8">
                  {markMutation.isPending ? "Saving..." : "Save Attendance"}
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Report Tab */}
      {tab === "report" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {!classId ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Users className="w-12 h-12 mb-3 opacity-20" />
              <p className="font-medium text-slate-500">Select a class to view report</p>
            </div>
          ) : summary?.length ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                  <th className="px-4 py-3 text-left font-medium">Student</th>
                  <th className="px-4 py-3 text-center font-medium">Present</th>
                  <th className="px-4 py-3 text-center font-medium">Absent</th>
                  <th className="px-4 py-3 text-center font-medium">Late</th>
                  <th className="px-4 py-3 text-center font-medium">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {summary.map(s => (
                  <tr key={s.studentId} className="border-b border-slate-50 last:border-0">
                    <td className="px-4 py-3 font-semibold text-slate-800">{s.studentName}</td>
                    <td className="px-4 py-3 text-center text-emerald-600 font-medium">{s.present}</td>
                    <td className="px-4 py-3 text-center text-red-600 font-medium">{s.absent}</td>
                    <td className="px-4 py-3 text-center text-amber-600 font-medium">{s.late}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${(s.percentage || 0) >= 75 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                        {s.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <p className="font-medium text-slate-500">No report data available for this class</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

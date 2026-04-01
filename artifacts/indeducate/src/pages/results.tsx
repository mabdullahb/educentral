import { useState, useMemo } from "react";
import { useGetResults, useGetClasses, useGetStudents, useCreateResult } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { FileBarChart, Award, BookOpen, Star } from "lucide-react";
import { useSchoolSettings } from "@/lib/schoolSettings";
import {
  getClassGroup, extractGradeNum, getGrade, getCGPA,
  gradeColor, BOARD_EXAMS, BOARD_SUBJECTS,
  type ClassGroup,
} from "@/lib/boardConfig";

type Tab = "enter" | "card";

export default function Results() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { settings } = useSchoolSettings();
  const board = settings.board;

  const [tab, setTab] = useState<Tab>("enter");
  const [classFilter, setClassFilter] = useState("all");
  const [termFilter, setTermFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const [formClass, setFormClass] = useState("");
  const [formData, setFormData] = useState({
    studentId: "", exam: BOARD_EXAMS[board][0], subject: "", maxMarks: "100", marksObtained: "",
  });

  const { data: results, isLoading } = useGetResults(
    { classId: classFilter !== "all" ? parseInt(classFilter) : undefined },
    { request: { headers: getAuthHeaders() } }
  );
  const { data: classes } = useGetClasses({ request: { headers: getAuthHeaders() } });
  const { data: students } = useGetStudents(
    { classId: formClass ? parseInt(formClass) : undefined },
    { request: { headers: getAuthHeaders() }, query: { enabled: !!formClass } }
  );
  const createMutation = useCreateResult({ request: { headers: getAuthHeaders() } });

  // Determine class group for the selected class in the form
  const selectedClass = useMemo(
    () => classes?.find(c => c.id.toString() === formClass),
    [classes, formClass]
  );
  const formClassGroup: ClassGroup = selectedClass
    ? getClassGroup(selectedClass.grade ?? extractGradeNum(selectedClass.name))
    : "middle";

  const boardSubjects = BOARD_SUBJECTS[board][formClassGroup];
  const boardExams = BOARD_EXAMS[board];

  // Helper: compute board-specific grade from a result record
  const computeGrade = (r: any): string => {
    const gradeNum = extractGradeNum(r.className || "");
    const group = getClassGroup(gradeNum);
    return getGrade(Number(r.percentage), board, group);
  };

  const filtered = results?.filter(r => {
    if (termFilter !== "all" && r.exam !== termFilter) return false;
    if (subjectFilter !== "all" && r.subject !== subjectFilter) return false;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        data: {
          ...formData,
          studentId: parseInt(formData.studentId),
          maxMarks: parseInt(formData.maxMarks),
          marksObtained: parseFloat(formData.marksObtained),
        }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/results"] });
      setFormData(f => ({ ...f, subject: "", marksObtained: "" }));
      toast({ title: "Result saved", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const allSubjects = Array.from(new Set(results?.map(r => r.subject) ?? []));
  const allTerms = Array.from(new Set(results?.map(r => r.exam) ?? []));

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Results</h1>
          <p className="text-sm text-slate-400 mt-0.5">Enter marks and view result cards</p>
        </div>
        <span className="text-xs bg-[#0d1b3e]/10 text-[#0d1b3e] px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
          <BookOpen className="w-3 h-3" /> {board}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setTab("enter")}
          className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors ${tab === "enter" ? "border-[#0d1b3e] text-[#0d1b3e]" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
          Enter Results
        </button>
        <button
          onClick={() => setTab("card")}
          className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors ${tab === "card" ? "border-[#0d1b3e] text-[#0d1b3e]" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
          Result Cards
        </button>
      </div>

      {/* ── ENTER RESULTS TAB ── */}
      {tab === "enter" && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="w-44 text-sm border-slate-200 rounded-lg"><SelectValue placeholder="All Classes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {classes?.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} {c.section}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={termFilter} onValueChange={setTermFilter}>
              <SelectTrigger className="w-44 text-sm border-slate-200 rounded-lg"><SelectValue placeholder="All Exams" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Exams</SelectItem>
                {allTerms.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={subjectFilter} onValueChange={setSubjectFilter}>
              <SelectTrigger className="w-44 text-sm border-slate-200 rounded-lg"><SelectValue placeholder="All Subjects" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {allSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Results table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center py-16">
                <div className="w-7 h-7 rounded-full border-2 border-[#e8c840] border-t-transparent animate-spin" />
              </div>
            ) : !filtered?.length ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <FileBarChart className="w-12 h-12 mb-3 opacity-20" />
                <p className="font-medium text-slate-500">No results found. Use the form below to add marks.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                    <th className="px-4 py-3 text-left font-medium">Student</th>
                    <th className="px-4 py-3 text-left font-medium">Class</th>
                    <th className="px-4 py-3 text-left font-medium">Exam</th>
                    <th className="px-4 py-3 text-left font-medium">Subject</th>
                    <th className="px-4 py-3 text-center font-medium">Score</th>
                    <th className="px-4 py-3 text-center font-medium">%</th>
                    <th className="px-4 py-3 text-center font-medium">Grade ({board})</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => {
                    const displayGrade = computeGrade(r);
                    return (
                      <tr key={r.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                        <td className="px-4 py-3 font-semibold text-slate-800">{r.studentName}</td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{r.className}</td>
                        <td className="px-4 py-3 text-slate-600">{r.exam}</td>
                        <td className="px-4 py-3 text-slate-600">{r.subject}</td>
                        <td className="px-4 py-3 text-center font-mono text-slate-700">{r.marksObtained}/{r.maxMarks}</td>
                        <td className="px-4 py-3 text-center font-semibold text-slate-800">{r.percentage}%</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${gradeColor(displayGrade)}`}>{displayGrade}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Add Result form */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-bold text-slate-700 text-sm mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#e8c840]" /> Record New Marks — {board}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid sm:grid-cols-3 gap-3">
                {/* Class */}
                <Select value={formClass} onValueChange={v => { setFormClass(v); setFormData(f => ({ ...f, studentId: "", exam: boardExams[0] })); }}>
                  <SelectTrigger className="text-sm border-slate-200 rounded-lg"><SelectValue placeholder="Select Class" /></SelectTrigger>
                  <SelectContent>{classes?.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} {c.section}</SelectItem>)}</SelectContent>
                </Select>
                {/* Student */}
                <Select value={formData.studentId} onValueChange={v => setFormData(f => ({ ...f, studentId: v }))} disabled={!formClass}>
                  <SelectTrigger className="text-sm border-slate-200 rounded-lg"><SelectValue placeholder="Select Student" /></SelectTrigger>
                  <SelectContent>{students?.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
                {/* Exam type */}
                <Select value={formData.exam} onValueChange={v => setFormData(f => ({ ...f, exam: v }))}>
                  <SelectTrigger className="text-sm border-slate-200 rounded-lg"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {boardExams.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {/* Subject (board-aware dropdown + custom text input) */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <Select value={formData.subject} onValueChange={v => setFormData(f => ({ ...f, subject: v }))}>
                    <SelectTrigger className="text-sm border-slate-200 rounded-lg">
                      <SelectValue placeholder="Select Subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {boardSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-1">
                  <Input
                    value={formData.subject}
                    onChange={e => setFormData(f => ({ ...f, subject: e.target.value }))}
                    placeholder="Or type custom subject"
                    className="text-sm border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div className="text-xs text-slate-400 flex items-center">
                  Pick from the list or type a custom subject name.
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <Input type="number" value={formData.maxMarks} onChange={e => setFormData(f => ({ ...f, maxMarks: e.target.value }))} placeholder="Max Marks" className="text-sm border-slate-200 rounded-lg" required />
                <Input type="number" step="0.5" value={formData.marksObtained} onChange={e => setFormData(f => ({ ...f, marksObtained: e.target.value }))} placeholder="Marks Obtained" className="text-sm border-slate-200 rounded-lg" required />
                <div className="flex items-center">
                  {formData.maxMarks && formData.marksObtained ? (() => {
                    const pct = Math.round((parseFloat(formData.marksObtained) / parseInt(formData.maxMarks)) * 100);
                    const g = getGrade(pct, board, formClassGroup);
                    return (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-slate-500">{pct}%</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${gradeColor(g)}`}>{g}</span>
                      </div>
                    );
                  })() : <span className="text-xs text-slate-400">Grade preview</span>}
                </div>
              </div>

              <Button type="submit" disabled={createMutation.isPending} className="w-full bg-[#0d1b3e] text-white rounded-lg">
                {createMutation.isPending ? "Saving..." : "Save Result"}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* ── RESULT CARDS TAB ── */}
      {tab === "card" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="w-44 text-sm border-slate-200 rounded-lg"><SelectValue placeholder="Select Class" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {classes?.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} {c.section}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={termFilter} onValueChange={setTermFilter}>
              <SelectTrigger className="w-44 text-sm border-slate-200 rounded-lg"><SelectValue placeholder="All Exams" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Exams</SelectItem>
                {allTerms.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {filtered?.length ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(
                filtered.reduce((acc, r) => {
                  const key = `${r.studentId}-${r.exam}`;
                  if (!acc[key]) acc[key] = {
                    name: r.studentName, cls: r.className, exam: r.exam,
                    gradeNum: extractGradeNum(r.className || ""), results: [],
                  };
                  acc[key].results.push(r);
                  return acc;
                }, {} as Record<string, any>)
              ).slice(0, 12).map(([key, card]: any) => {
                const group = getClassGroup(card.gradeNum);
                const avg = Math.round(
                  card.results.reduce((s: number, r: any) => s + Number(r.percentage), 0) / card.results.length
                );
                const isCGPA = board === "CBSE" && group === "secondary";
                const cgpa = isCGPA
                  ? getCGPA(card.results.map((r: any) => ({ pct: Number(r.percentage) })), group)
                  : null;
                const overallGrade = getGrade(avg, board, group);

                return (
                  <div key={key} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    {/* Card header */}
                    <div className="bg-[#0d1b3e] px-4 py-3 text-white">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-bold text-sm">{card.name}</p>
                          <p className="text-xs text-white/60">{card.cls} · {card.exam}</p>
                        </div>
                        <span className="text-[10px] font-bold bg-[#e8c840]/20 text-[#e8c840] px-1.5 py-0.5 rounded">{board}</span>
                      </div>
                    </div>

                    {/* Subject rows */}
                    <div className="p-4 space-y-1.5">
                      {card.results.map((r: any) => {
                        const g = getGrade(Number(r.percentage), board, group);
                        return (
                          <div key={r.id} className="flex justify-between text-sm items-center">
                            <span className="text-slate-600 text-xs">{r.subject}</span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-slate-400 font-mono">{r.marksObtained}/{r.maxMarks}</span>
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${gradeColor(g)}`}>{g}</span>
                            </div>
                          </div>
                        );
                      })}

                      {/* Overall */}
                      <div className="border-t border-slate-100 pt-2 mt-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-[#e8c840]" />
                            <span className="text-sm font-bold text-slate-700">
                              {isCGPA ? "CGPA" : "Overall"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {isCGPA ? (
                              <span className="font-bold text-[#0d1b3e]">{cgpa} / 10</span>
                            ) : (
                              <>
                                <span className="text-sm font-bold text-[#0d1b3e]">{avg}%</span>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${gradeColor(overallGrade)}`}>{overallGrade}</span>
                              </>
                            )}
                          </div>
                        </div>
                        {isCGPA && (
                          <p className="text-[10px] text-slate-400 mt-0.5">CBSE 10-point CGPA · {avg}% overall</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl flex flex-col items-center justify-center py-20 text-slate-400">
              <Award className="w-12 h-12 mb-3 opacity-20" />
              <p className="font-medium text-slate-500">Select a class to view result cards</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

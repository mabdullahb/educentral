import { useState, useRef } from "react";
import { useGetStudents, useCreateStudent, useGetClasses, useDeleteStudent, useUpdateStudent } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus, Trash2, Edit, Download, Eye, X, GraduationCap, Phone, User, BookOpen, Upload, FileSpreadsheet, FileText, FileDown } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import { PhotoUpload } from "@/components/PhotoUpload";

function generateIdCard(student: any, schoolName = "EduCentral") {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [85.6, 135] });

  // Navy header background
  doc.setFillColor(13, 27, 62);
  doc.rect(0, 0, 85.6, 38, "F");

  // Yellow accent stripe
  doc.setFillColor(232, 200, 64);
  doc.rect(0, 38, 85.6, 2.5, "F");

  // School name
  doc.setTextColor(232, 200, 64);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(schoolName.toUpperCase(), 42.8, 14, { align: "center" });

  // Subtitle
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.text("India's AI School Management System", 42.8, 21, { align: "center" });

  // ID CARD label
  doc.setFillColor(232, 200, 64);
  doc.roundedRect(22, 26, 41.6, 8, 1.5, 1.5, "F");
  doc.setTextColor(13, 27, 62);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("STUDENT IDENTITY CARD", 42.8, 31.2, { align: "center" });

  // White body
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 40.5, 85.6, 94.5, "F");

  // Avatar circle
  doc.setFillColor(220, 230, 255);
  doc.circle(42.8, 56, 12, "F");
  doc.setTextColor(13, 27, 62);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  const initials = (student.name || "?").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();
  doc.text(initials, 42.8, 60.5, { align: "center" });

  // Student name
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(13, 27, 62);
  doc.text(student.name || "", 42.8, 76, { align: "center" });

  // Divider
  doc.setDrawColor(220, 220, 220);
  doc.line(10, 80, 75.6, 80);

  // Info rows — 2-column layout to fit all fields
  const leftRows = [
    { label: "CLASS", value: student.className || "—" },
    { label: "FATHER", value: student.parentName || "—" },
    { label: "PHONE", value: student.parentPhone || "—" },
  ];
  const rightRows = [
    { label: "GENDER", value: (student.gender || "").charAt(0).toUpperCase() + (student.gender || "").slice(1) || "—" },
    { label: "ADM. NO.", value: student.admissionNo || "—" },
    { label: "DOB", value: student.dateOfBirth || "—" },
  ];

  const startY = 86;
  const colL = 10;
  const colR = 46;

  leftRows.forEach((row, i) => {
    const ry = startY + i * 11.5;
    // Left column
    doc.setFontSize(6);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(130, 130, 130);
    doc.text(row.label, colL, ry);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(20, 20, 20);
    doc.text(String(row.value).slice(0, 18), colL, ry + 4.2);
    // Right column
    const rRow = rightRows[i];
    doc.setFontSize(6);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(130, 130, 130);
    doc.text(rRow.label, colR, ry);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(20, 20, 20);
    doc.text(String(rRow.value).slice(0, 18), colR, ry + 4.2);
  });

  // Footer
  doc.setFillColor(13, 27, 62);
  doc.rect(0, 123, 85.6, 12, "F");
  doc.setTextColor(232, 200, 64);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "bold");
  doc.text(`Issued: ${format(new Date(), "dd/MM/yyyy")}`, 10, 130.5);
  doc.setTextColor(255, 255, 255);
  doc.text("EduCentral — India's AI School System", 75.6, 130.5, { align: "right" });

  doc.save(`Student-ID-${student.admissionNo || student.name}.pdf`);
}

const CSV_HEADERS = ["Name", "Admission No", "Class Name", "Gender", "Date of Birth", "Father Name", "Phone", "Blood Group", "Address"];
const CSV_TEMPLATE = CSV_HEADERS.join(",") + "\nAbdullah Khan,ADM-2025-001,Class 5A,male,2014-06-15,Mohammad Farooq,9876543210,B+,123 Main Street\n";

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Students() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [profileStudent, setProfileStudent] = useState<any>(null);
  const [editStudent, setEditStudent] = useState<any>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importRows, setImportRows] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: students, isLoading } = useGetStudents(
    { search: search || undefined, classId: classFilter !== "all" ? parseInt(classFilter) : undefined },
    { request: { headers: getAuthHeaders() } }
  );

  const { data: classes } = useGetClasses({ request: { headers: getAuthHeaders() } });

  const createMutation = useCreateStudent({ request: { headers: getAuthHeaders() } });
  const deleteMutation = useDeleteStudent({ request: { headers: getAuthHeaders() } });
  const updateMutation = useUpdateStudent({ request: { headers: getAuthHeaders() } });

  const emptyForm = { name: "", admissionNo: "", gender: "male", dateOfBirth: "", classId: "", parentName: "", parentPhone: "", address: "", bloodGroup: "", photo: "" };
  const [formData, setFormData] = useState(emptyForm);
  const [editForm, setEditForm] = useState(emptyForm);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.classId) {
      toast({ title: "Please select a class", variant: "destructive" });
      return;
    }
    try {
      await createMutation.mutateAsync({
        data: {
          ...formData,
          classId: parseInt(formData.classId),
          gender: formData.gender as any,
          admissionDate: new Date().toISOString().split("T")[0]
        }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setOpen(false);
      setFormData(emptyForm);
      toast({ title: "Student added successfully", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch (err: any) {
      toast({ title: "Error adding student", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Delete this student permanently?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        queryClient.invalidateQueries({ queryKey: ["/api/students"] });
        toast({ title: "Student deleted" });
      } catch {
        toast({ title: "Error deleting", variant: "destructive" });
      }
    }
  };

  const openEdit = (student: any) => {
    setEditForm({
      name: student.name || "",
      admissionNo: student.admissionNo || "",
      gender: student.gender || "male",
      dateOfBirth: student.dateOfBirth || "",
      classId: student.classId ? student.classId.toString() : "",
      parentName: student.parentName || "",
      parentPhone: student.parentPhone || "",
      address: student.address || "",
      bloodGroup: student.bloodGroup || "",
      photo: student.photo || "",
    });
    setEditStudent(student);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudent || !editForm.classId) {
      toast({ title: "Please select a class", variant: "destructive" });
      return;
    }
    try {
      await updateMutation.mutateAsync({
        id: editStudent.id,
        data: {
          ...editForm,
          classId: parseInt(editForm.classId),
          gender: editForm.gender as any,
        }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setEditStudent(null);
      toast({ title: "Student updated successfully", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch (err: any) {
      toast({ title: "Error updating student", description: err.message, variant: "destructive" });
    }
  };

  // ── Export helpers ────────────────────────────────────────────────────────
  const exportCSV = () => {
    if (!students?.length) return;
    const rows = students.map(s => [
      s.name, s.admissionNo, s.className || "", s.gender,
      s.dateOfBirth || "", s.parentName, s.parentPhone,
      s.bloodGroup || "", s.address || ""
    ]);
    const csv = [CSV_HEADERS, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    downloadBlob(csv, "students.csv", "text/csv;charset=utf-8;");
  };

  const exportExcel = () => {
    if (!students?.length) return;
    const data = students.map(s => ({
      Name: s.name, "Admission No": s.admissionNo, "Class": s.className || "",
      Gender: s.gender, "Date of Birth": s.dateOfBirth || "",
      "Father Name": s.parentName, Phone: s.parentPhone,
      "Blood Group": s.bloodGroup || "", Address: s.address || ""
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, "students.xlsx");
  };

  const parseAndPreviewFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) { toast({ title: "File is empty", variant: "destructive" }); return; }
      const headers = lines[0].split(",").map(h => h.replace(/^"|"$/g, "").trim().toLowerCase());
      const rows = lines.slice(1).map(line => {
        const cols = line.match(/("(?:[^"]|"")*"|[^,]*)/g)?.map(c => c.replace(/^"|"$/g, "").replace(/""/g, '"').trim()) || [];
        return {
          name: cols[headers.indexOf("name")] || "",
          admissionNo: cols[headers.indexOf("admission no")] || cols[headers.indexOf("admission_no")] || "",
          className: cols[headers.indexOf("class name")] || cols[headers.indexOf("class")] || "",
          gender: cols[headers.indexOf("gender")] || "male",
          dateOfBirth: cols[headers.indexOf("date of birth")] || cols[headers.indexOf("dob")] || "",
          parentName: cols[headers.indexOf("father name")] || cols[headers.indexOf("parent name")] || "",
          parentPhone: cols[headers.indexOf("phone")] || "",
          bloodGroup: cols[headers.indexOf("blood group")] || "",
          address: cols[headers.indexOf("address")] || "",
        };
      }).filter(r => r.name);
      setImportRows(rows);
      if (!rows.length) toast({ title: "No valid rows found", variant: "destructive" });
    };
    reader.readAsText(file);
  };

  const handleImportConfirm = async () => {
    if (!importRows.length || !classes) return;
    setImporting(true);
    let success = 0, failed = 0;
    for (const row of importRows) {
      const cls = classes.find(c =>
        `${c.name}${c.section ? ` ${c.section}` : ""}`.toLowerCase() === row.className.toLowerCase() ||
        c.name.toLowerCase() === row.className.toLowerCase()
      );
      if (!cls) { failed++; continue; }
      try {
        await createMutation.mutateAsync({ data: { ...row, classId: cls.id, gender: row.gender as any, admissionDate: new Date().toISOString().split("T")[0] } });
        success++;
      } catch { failed++; }
    }
    queryClient.invalidateQueries({ queryKey: ["/api/students"] });
    setImporting(false);
    setImportOpen(false);
    setImportRows([]);
    toast({
      title: `Import complete: ${success} added${failed ? `, ${failed} failed` : ""}`,
      className: failed ? "" : "bg-emerald-50 text-emerald-900 border-emerald-200"
    });
  };

  return (
    <div className="space-y-4">
      {/* Hidden file input for CSV import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) { parseAndPreviewFile(file); setImportOpen(true); }
          e.target.value = "";
        }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Students</h1>
          <p className="text-sm text-slate-400 mt-0.5">{students?.length ?? 0} students enrolled</p>
        </div>

        {/* Toolbar buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Template */}
          <button
            onClick={() => downloadBlob(CSV_TEMPLATE, "students_template.csv", "text/csv;charset=utf-8;")}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors"
          >
            <FileDown className="w-3.5 h-3.5" /> Template
          </button>

          {/* Import Students */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
          >
            <Upload className="w-3.5 h-3.5" /> Import Students
          </button>

          {/* Export CSV */}
          <button
            onClick={exportCSV}
            disabled={!students?.length}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 rounded-lg transition-colors"
          >
            <FileText className="w-3.5 h-3.5" /> Export CSV
          </button>

          {/* Export Excel */}
          <button
            onClick={exportExcel}
            disabled={!students?.length}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Export Excel
          </button>

          {/* Add Student dialog trigger */}
          <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white rounded-lg text-xs px-4 py-2 h-auto font-semibold">
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Student
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[680px] rounded-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-[#0d1b3e] border-b pb-3">Student Registration</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-5 mt-2">
              <div className="flex justify-center pb-1">
                <PhotoUpload
                  value={formData.photo}
                  onChange={v => setFormData({ ...formData, photo: v })}
                  initials={formData.name ? formData.name.charAt(0) : "?"}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Full Name <span className="text-red-500">*</span></label>
                  <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="rounded-xl bg-slate-50" placeholder="e.g. Abdullah Khan" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Admission No. <span className="text-red-500">*</span></label>
                  <Input value={formData.admissionNo} onChange={e => setFormData({ ...formData, admissionNo: e.target.value })} className="rounded-xl bg-slate-50" placeholder="e.g. ADM-2025-001" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Class <span className="text-red-500">*</span></label>
                  <Select value={formData.classId} onValueChange={v => setFormData({ ...formData, classId: v })}>
                    <SelectTrigger className="rounded-xl bg-slate-50"><SelectValue placeholder="Select Class" /></SelectTrigger>
                    <SelectContent>
                      {classes?.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}{c.section ? ` — ${c.section}` : ""}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Gender <span className="text-red-500">*</span></label>
                  <Select value={formData.gender} onValueChange={v => setFormData({ ...formData, gender: v })}>
                    <SelectTrigger className="rounded-xl bg-slate-50"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Date of Birth</label>
                  <Input type="date" value={formData.dateOfBirth} onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })} className="rounded-xl bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Blood Group</label>
                  <Select value={formData.bloodGroup} onValueChange={v => setFormData({ ...formData, bloodGroup: v })}>
                    <SelectTrigger className="rounded-xl bg-slate-50"><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-1 md:col-span-2 border-t pt-3">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Parent / Guardian Details</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Parent Name <span className="text-red-500">*</span></label>
                  <Input value={formData.parentName} onChange={e => setFormData({ ...formData, parentName: e.target.value })} className="rounded-xl bg-slate-50" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Phone Number <span className="text-red-500">*</span></label>
                  <Input value={formData.parentPhone} onChange={e => setFormData({ ...formData, parentPhone: e.target.value })} className="rounded-xl bg-slate-50" required />
                </div>
                <div className="space-y-1.5 col-span-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Home Address</label>
                  <Input value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="rounded-xl bg-slate-50" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending} className="rounded-xl bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white px-8">
                  {createMutation.isPending ? "Saving..." : "Save Student"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>{/* end toolbar */}
      </div>{/* end header */}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input placeholder="Search by name or admission no..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 rounded-xl bg-white border-slate-200" />
        </div>
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-full sm:w-[200px] rounded-xl bg-white border-slate-200">
            <SelectValue placeholder="All Classes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {classes?.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}{c.section ? ` — ${c.section}` : ""}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Student Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[2.5fr_1.5fr_1fr_1fr_auto] gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          <span>Student Name</span>
          <span>Father's Name</span>
          <span>Class</span>
          <span>Admission No.</span>
          <span className="text-right pr-1">Actions</span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8c840]" />
          </div>
        ) : !students?.length ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <GraduationCap className="w-12 h-12 mb-3 opacity-30" />
            <p className="font-medium text-sm">No students yet</p>
            <p className="text-xs mt-1">Click "Add Student" to enrol your first student</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {students.map((student: any) => (
              <div key={student.id} className="grid grid-cols-[2.5fr_1.5fr_1fr_1fr_auto] gap-3 items-center px-4 py-3 hover:bg-slate-50 transition-colors">
                {/* Student name */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full shrink-0 overflow-hidden bg-indigo-100 text-[#0d1b3e] flex items-center justify-center font-bold text-sm border border-slate-200">
                    {student.photo
                      ? <img src={student.photo} alt={student.name} className="w-full h-full object-cover" />
                      : student.name.charAt(0).toUpperCase()
                    }
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">{student.name}</p>
                    <p className="text-xs text-slate-400 capitalize">{student.gender}</p>
                  </div>
                </div>
                {/* Father */}
                <div className="min-w-0">
                  <p className="text-sm text-slate-700 truncate">{student.parentName || "—"}</p>
                  {student.parentPhone && <p className="text-xs text-slate-400 flex items-center gap-1"><Phone className="w-3 h-3" />{student.parentPhone}</p>}
                </div>
                {/* Class badge */}
                <div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#0d1b3e]/10 text-[#0d1b3e]">
                    {student.className || `ID ${student.classId}`}
                  </span>
                </div>
                {/* Admission no */}
                <p className="text-sm font-mono text-slate-600">{student.admissionNo}</p>
                {/* Actions */}
                <div className="flex items-center gap-1">
                  <button title="Download ID Card" onClick={() => generateIdCard(student)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0d1b3e] hover:bg-slate-100 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                  <button title="View Profile" onClick={() => setProfileStudent(student)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0d1b3e] hover:bg-slate-100 transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button title="Edit" onClick={() => openEdit(student)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0d1b3e] hover:bg-slate-100 transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button title="Delete" onClick={() => handleDelete(student.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Student Modal */}
      {editStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[680px] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-xl font-bold text-[#0d1b3e]">Edit Student</h2>
              <button onClick={() => setEditStudent(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-5">
              <div className="flex justify-center pb-1">
                <PhotoUpload
                  value={editForm.photo}
                  onChange={v => setEditForm({ ...editForm, photo: v })}
                  initials={editForm.name ? editForm.name.charAt(0) : "?"}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Full Name <span className="text-red-500">*</span></label>
                  <Input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="rounded-xl bg-slate-50" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Admission No. <span className="text-red-500">*</span></label>
                  <Input value={editForm.admissionNo} onChange={e => setEditForm({ ...editForm, admissionNo: e.target.value })} className="rounded-xl bg-slate-50" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Class <span className="text-red-500">*</span></label>
                  <Select value={editForm.classId} onValueChange={v => setEditForm({ ...editForm, classId: v })}>
                    <SelectTrigger className="rounded-xl bg-slate-50"><SelectValue placeholder="Select Class" /></SelectTrigger>
                    <SelectContent>
                      {classes?.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}{c.section ? ` — ${c.section}` : ""}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Gender</label>
                  <Select value={editForm.gender} onValueChange={v => setEditForm({ ...editForm, gender: v })}>
                    <SelectTrigger className="rounded-xl bg-slate-50"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Date of Birth</label>
                  <Input type="date" value={editForm.dateOfBirth} onChange={e => setEditForm({ ...editForm, dateOfBirth: e.target.value })} className="rounded-xl bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Blood Group</label>
                  <Select value={editForm.bloodGroup} onValueChange={v => setEditForm({ ...editForm, bloodGroup: v })}>
                    <SelectTrigger className="rounded-xl bg-slate-50"><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-1 md:col-span-2 border-t pt-3">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Parent / Guardian Details</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Parent Name <span className="text-red-500">*</span></label>
                  <Input value={editForm.parentName} onChange={e => setEditForm({ ...editForm, parentName: e.target.value })} className="rounded-xl bg-slate-50" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Phone Number</label>
                  <Input value={editForm.parentPhone} onChange={e => setEditForm({ ...editForm, parentPhone: e.target.value })} className="rounded-xl bg-slate-50" />
                </div>
                <div className="space-y-1.5 col-span-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Home Address</label>
                  <Input value={editForm.address} onChange={e => setEditForm({ ...editForm, address: e.target.value })} className="rounded-xl bg-slate-50" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setEditStudent(null)} className="rounded-xl">Cancel</Button>
                <Button type="submit" disabled={updateMutation.isPending} className="rounded-xl bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white px-8">
                  {updateMutation.isPending ? "Saving..." : "Update Student"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Profile View Modal */}
      {profileStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            {/* Header */}
            <div className="bg-[#0d1b3e] p-6 text-center relative">
              <button onClick={() => setProfileStudent(null)} className="absolute top-3 right-3 text-white/50 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
              <div className="w-16 h-16 rounded-full overflow-hidden bg-[#e8c840] flex items-center justify-center text-[#0d1b3e] font-black text-2xl mx-auto mb-3 border-2 border-white/20">
                {profileStudent.photo
                  ? <img src={profileStudent.photo} alt={profileStudent.name} className="w-full h-full object-cover" />
                  : profileStudent.name.charAt(0).toUpperCase()
                }
              </div>
              <h2 className="text-white font-bold text-lg">{profileStudent.name}</h2>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="bg-[#e8c840] text-[#0d1b3e] text-xs font-bold px-2.5 py-0.5 rounded-full">{profileStudent.className}</span>
                <span className="text-white/50 text-xs font-mono">{profileStudent.admissionNo}</span>
              </div>
            </div>
            {/* Details */}
            <div className="p-5 space-y-3">
              {[
                { icon: <User className="w-4 h-4" />, label: "Gender", value: profileStudent.gender ? profileStudent.gender.charAt(0).toUpperCase() + profileStudent.gender.slice(1) : "—" },
                { icon: <BookOpen className="w-4 h-4" />, label: "Date of Birth", value: profileStudent.dateOfBirth ? format(new Date(profileStudent.dateOfBirth), "dd MMM yyyy") : "—" },
                { icon: <User className="w-4 h-4" />, label: "Father / Guardian", value: profileStudent.parentName || "—" },
                { icon: <Phone className="w-4 h-4" />, label: "Phone", value: profileStudent.parentPhone || "—" },
                { icon: <GraduationCap className="w-4 h-4" />, label: "Blood Group", value: profileStudent.bloodGroup || "—" },
              ].map(row => (
                <div key={row.label} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">{row.icon}</div>
                  <div className="flex-1 flex justify-between items-center">
                    <span className="text-xs text-slate-400">{row.label}</span>
                    <span className="text-sm font-semibold text-slate-700">{row.value}</span>
                  </div>
                </div>
              ))}
              {profileStudent.address && (
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0 mt-0.5"><GraduationCap className="w-4 h-4" /></div>
                  <div className="flex-1">
                    <span className="text-xs text-slate-400">Address</span>
                    <p className="text-sm text-slate-700 mt-0.5">{profileStudent.address}</p>
                  </div>
                </div>
              )}
            </div>
            {/* Footer actions */}
            <div className="px-5 pb-5 flex gap-2">
              <button onClick={() => generateIdCard(profileStudent)}
                className="flex-1 flex items-center justify-center gap-2 bg-[#0d1b3e] text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-[#1a2d5a] transition-colors">
                <Download className="w-4 h-4" /> Download ID Card
              </button>
              <button onClick={() => setProfileStudent(null)}
                className="flex-1 flex items-center justify-center text-sm font-semibold py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Preview Modal */}
      {importOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b shrink-0">
              <div>
                <h2 className="text-lg font-bold text-[#0d1b3e]">Import Students</h2>
                <p className="text-xs text-slate-500 mt-0.5">{importRows.length} student{importRows.length !== 1 ? "s" : ""} ready to import</p>
              </div>
              <button onClick={() => { setImportOpen(false); setImportRows([]); }} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {importRows.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-8 flex-1">
                <Upload className="w-10 h-10 text-slate-300 mb-3" />
                <p className="font-semibold text-slate-500 mb-1">No rows found in the file</p>
                <p className="text-xs text-slate-400 text-center">Make sure your CSV has the correct headers. Download the template to get started.</p>
                <button
                  onClick={() => downloadBlob(CSV_TEMPLATE, "students_template.csv", "text/csv;charset=utf-8;")}
                  className="mt-4 flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0d1b3e] border border-[#0d1b3e] rounded-lg hover:bg-[#0d1b3e]/5 transition-colors"
                >
                  <FileDown className="w-4 h-4" /> Download Template
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-auto flex-1">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                      <tr>
                        {["#", "Name", "Admission No", "Class", "Gender", "Father", "Phone", "Blood Grp"].map(h => (
                          <th key={h} className="px-3 py-2.5 text-left font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {importRows.map((r, i) => (
                        <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/60">
                          <td className="px-3 py-2 text-slate-400 font-mono">{i + 1}</td>
                          <td className="px-3 py-2 font-semibold text-slate-800 whitespace-nowrap">{r.name}</td>
                          <td className="px-3 py-2 font-mono text-slate-600">{r.admissionNo}</td>
                          <td className="px-3 py-2">
                            <span className={`inline-block px-2 py-0.5 rounded-full font-semibold ${
                              classes?.find(c => c.name.toLowerCase() === r.className.toLowerCase() || `${c.name}${c.section ? ` ${c.section}` : ""}`.toLowerCase() === r.className.toLowerCase())
                                ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
                            }`}>
                              {r.className || "—"}
                            </span>
                          </td>
                          <td className="px-3 py-2 capitalize text-slate-600">{r.gender}</td>
                          <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{r.parentName}</td>
                          <td className="px-3 py-2 font-mono text-slate-600">{r.parentPhone}</td>
                          <td className="px-3 py-2 text-center">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{r.bloodGroup || "—"}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-4 border-t bg-slate-50/50 flex items-center justify-between shrink-0 rounded-b-2xl">
                  <p className="text-xs text-amber-600 font-medium">
                    Rows with unrecognised class names (shown in red) will be skipped.
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => { setImportOpen(false); setImportRows([]); }}
                      className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors">
                      Cancel
                    </button>
                    <button onClick={handleImportConfirm} disabled={importing}
                      className="px-6 py-2 text-sm font-semibold text-white bg-[#0d1b3e] hover:bg-[#1a2d5a] disabled:opacity-50 rounded-lg transition-colors flex items-center gap-2">
                      {importing ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Importing...</>
                      ) : (
                        <><Upload className="w-4 h-4" /> Import {importRows.length} Students</>
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { getAuthHeaders } from "@/lib/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus, X, Edit, Trash2, Users, Phone, Mail, BookOpen, GraduationCap, Award } from "lucide-react";
import { PhotoUpload } from "@/components/PhotoUpload";

type Teacher = {
  id: number;
  name: string;
  subject: string;
  phone?: string;
  email?: string;
  qualification?: string;
  experience?: string;
  photo?: string;
  classAssigned?: string;
  joinDate?: string;
  status: string;
};

const API_BASE = "/api";
const emptyForm = {
  name: "", subject: "", phone: "", email: "",
  qualification: "", experience: "", classAssigned: "", joinDate: "", photo: ""
};

const SUBJECT_COLORS: Record<string, string> = {
  "Mathematics": "bg-blue-100 text-blue-700",
  "Science":     "bg-green-100 text-green-700",
  "Physics":     "bg-indigo-100 text-indigo-700",
  "English":     "bg-purple-100 text-purple-700",
  "Urdu":        "bg-pink-100 text-pink-700",
  "Computer":    "bg-cyan-100 text-cyan-700",
  "Social":      "bg-amber-100 text-amber-700",
};
const subjectColor = (s: string) => {
  const key = Object.keys(SUBJECT_COLORS).find(k => s.includes(k));
  return key ? SUBJECT_COLORS[key] : "bg-slate-100 text-slate-600";
};

export default function Teachers() {
  const { toast } = useToast();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTeacher, setEditTeacher] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const headers = getAuthHeaders() as Record<string, string>;

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/teachers`, { headers });
      const data = await res.json();
      setTeachers(Array.isArray(data) ? data : []);
    } catch { setTeachers([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTeachers(); }, []);

  const openAdd = () => { setEditTeacher(null); setFormData(emptyForm); setModalOpen(true); };

  const openEdit = (t: Teacher) => {
    setEditTeacher(t);
    setFormData({
      name: t.name, subject: t.subject, phone: t.phone || "",
      email: t.email || "", qualification: t.qualification || "",
      experience: t.experience || "", classAssigned: t.classAssigned || "",
      joinDate: t.joinDate || "", photo: t.photo || ""
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editTeacher) {
        await fetch(`${API_BASE}/teachers/${editTeacher.id}`, {
          method: "PUT", headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        });
        toast({ title: "Teacher updated", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
      } else {
        await fetch(`${API_BASE}/teachers`, {
          method: "POST", headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        });
        toast({ title: "Teacher added successfully", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
      }
      setModalOpen(false);
      fetchTeachers();
    } catch (err: any) {
      toast({ title: "Error saving teacher", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this teacher permanently?")) return;
    await fetch(`${API_BASE}/teachers/${id}`, { method: "DELETE", headers });
    toast({ title: "Teacher removed" });
    fetchTeachers();
  };

  const filtered = teachers.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Teachers</h1>
          <p className="text-sm text-slate-400 mt-0.5">{teachers.length} staff members</p>
        </div>
        <Button onClick={openAdd} className="bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white rounded-xl text-xs px-4 py-2 h-auto font-semibold">
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Teacher
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <Input placeholder="Search by name or subject..." value={search} onChange={e => setSearch(e.target.value)}
          className="pl-10 rounded-xl bg-white border-slate-200" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[2.5fr_1.5fr_1fr_1fr_auto] gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          <span>Teacher Name</span>
          <span>Subject / Classes</span>
          <span>Phone</span>
          <span>Experience</span>
          <span className="text-right pr-1">Actions</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8c840]" />
          </div>
        ) : !filtered.length ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Users className="w-12 h-12 mb-3 opacity-30" />
            <p className="font-medium text-sm text-slate-500">
              {search ? "No teachers match your search" : "No teachers added yet"}
            </p>
            {!search && <p className="text-xs mt-1">Click "+ Add Teacher" to get started</p>}
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filtered.map(t => (
              <div key={t.id} className="grid grid-cols-[2.5fr_1.5fr_1fr_1fr_auto] gap-3 items-center px-4 py-3 hover:bg-slate-50 transition-colors">

                {/* Name + photo */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full shrink-0 overflow-hidden bg-[#e8c840] text-[#0d1b3e] flex items-center justify-center font-bold text-sm border border-slate-200">
                    {t.photo
                      ? <img src={t.photo} alt={t.name} className="w-full h-full object-cover" />
                      : t.name.charAt(0).toUpperCase()
                    }
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">{t.name}</p>
                    <p className="text-xs text-slate-400 truncate">{t.qualification || t.email || "—"}</p>
                  </div>
                </div>

                {/* Subject + classes */}
                <div className="min-w-0">
                  <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${subjectColor(t.subject)}`}>
                    {t.subject}
                  </span>
                  {t.classAssigned && (
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />{t.classAssigned}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  {t.phone
                    ? <p className="text-sm font-mono text-slate-600 flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" />{t.phone}</p>
                    : <span className="text-slate-300 text-sm">—</span>
                  }
                </div>

                {/* Experience */}
                <div>
                  {t.experience
                    ? <span className="inline-flex items-center gap-1 text-xs text-slate-600"><Award className="w-3 h-3 text-slate-400" />{t.experience}</span>
                    : <span className="text-slate-300 text-sm">—</span>
                  }
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  <button title="Edit" onClick={() => openEdit(t)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0d1b3e] hover:bg-slate-100 transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button title="Delete" onClick={() => handleDelete(t.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[620px] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-xl font-bold text-[#0d1b3e]">{editTeacher ? "Edit Teacher" : "Add Teacher"}</h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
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
                  <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="rounded-xl bg-slate-50" placeholder="e.g. Abdul Rehman Khan" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Subject <span className="text-red-500">*</span></label>
                  <Input value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    className="rounded-xl bg-slate-50" placeholder="e.g. Mathematics" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Phone Number</label>
                  <Input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="rounded-xl bg-slate-50" placeholder="e.g. 9876543210" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Email Address</label>
                  <Input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="rounded-xl bg-slate-50" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Qualification</label>
                  <Input value={formData.qualification} onChange={e => setFormData({ ...formData, qualification: e.target.value })}
                    className="rounded-xl bg-slate-50" placeholder="e.g. M.Sc Mathematics" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Experience</label>
                  <Input value={formData.experience} onChange={e => setFormData({ ...formData, experience: e.target.value })}
                    className="rounded-xl bg-slate-50" placeholder="e.g. 8 yrs" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Classes Assigned</label>
                  <Input value={formData.classAssigned} onChange={e => setFormData({ ...formData, classAssigned: e.target.value })}
                    className="rounded-xl bg-slate-50" placeholder="e.g. Class 9-10" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Join Date</label>
                  <Input type="date" value={formData.joinDate} onChange={e => setFormData({ ...formData, joinDate: e.target.value })}
                    className="rounded-xl bg-slate-50" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="rounded-xl">Cancel</Button>
                <Button type="submit" disabled={saving} className="rounded-xl bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white px-8">
                  {saving ? "Saving..." : editTeacher ? "Update Teacher" : "Add Teacher"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  Shield, School, Users, LogOut, Trash2, RefreshCw, ChevronDown,
  UserCheck, MessageSquare, Clock, CheckCircle2, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const API = import.meta.env.BASE_URL.replace(/\/$/, "") + "/api";
const getSAToken = () => localStorage.getItem("educentral_sa_token") || "";
const saHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getSAToken()}`,
});

type Stats = { totalSchools: number; totalLeads: number; newLeads: number; contactedLeads: number };
type SchoolRecord = { id: number; name: string; email: string; schoolName: string; schoolSlug: string; role: string; createdAt: string };
type Lead = { id: number; name: string; phone: string; schoolName: string; email: string | null; city: string | null; schoolSize: string | null; status: string; notes: string | null; createdAt: string };

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-100 text-blue-700",
  contacted: "bg-amber-100 text-amber-700",
  demo_done: "bg-purple-100 text-purple-700",
  converted: "bg-emerald-100 text-emerald-700",
  lost: "bg-slate-100 text-slate-500",
};

export default function SuperAdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [stats, setStats] = useState<Stats | null>(null);
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activeTab, setActiveTab] = useState<"schools" | "leads">("schools");
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    const token = getSAToken();
    if (!token) { setLocation("/superadmin"); return; }
    setLoading(true);
    try {
      const [statsRes, schoolsRes, leadsRes] = await Promise.all([
        fetch(`${API}/superadmin/stats`, { headers: saHeaders() }),
        fetch(`${API}/superadmin/schools`, { headers: saHeaders() }),
        fetch(`${API}/superadmin/leads`, { headers: saHeaders() }),
      ]);
      if (statsRes.status === 401 || statsRes.status === 403) {
        localStorage.removeItem("educentral_sa_token");
        setLocation("/superadmin");
        return;
      }
      if (statsRes.ok) setStats(await statsRes.json());
      if (schoolsRes.ok) setSchools(await schoolsRes.json());
      if (leadsRes.ok) setLeads(await leadsRes.json());
    } finally {
      setLoading(false);
    }
  }, [setLocation]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const deleteSchool = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const res = await fetch(`${API}/superadmin/schools/${id}`, { method: "DELETE", headers: saHeaders() });
    if (res.ok) {
      setSchools(s => s.filter(sc => sc.id !== id));
      toast({ title: "School removed", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    }
  };

  const updateLeadStatus = async (id: number, status: string) => {
    const res = await fetch(`${API}/superadmin/leads/${id}`, {
      method: "PATCH", headers: saHeaders(), body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setLeads(ls => ls.map(l => l.id === id ? updated : l));
      toast({ title: "Status updated", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    }
  };

  const logout = () => {
    localStorage.removeItem("educentral_sa_token");
    setLocation("/superadmin");
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      {/* Header */}
      <header className="bg-[#0d1b3e] px-6 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#e8c840] flex items-center justify-center">
            <Shield className="w-4 h-4 text-[#0d1b3e]" />
          </div>
          <div>
            <p className="text-white font-bold text-sm">EduCentral Owner Portal</p>
            <p className="text-white/40 text-xs">System Administration</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchAll} className="text-white/40 hover:text-white transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
          <Button onClick={logout} variant="ghost" size="sm"
            className="text-white/60 hover:text-white hover:bg-white/10 gap-1.5 text-xs">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </Button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: School, label: "Registered Schools", value: stats?.totalSchools ?? "—", color: "text-[#0d1b3e]", bg: "bg-[#0d1b3e]/5" },
            { icon: Users, label: "Total Leads", value: stats?.totalLeads ?? "—", color: "text-blue-600", bg: "bg-blue-50" },
            { icon: AlertCircle, label: "New Leads", value: stats?.newLeads ?? "—", color: "text-amber-600", bg: "bg-amber-50" },
            { icon: CheckCircle2, label: "Contacted", value: stats?.contactedLeads ?? "—", color: "text-emerald-600", bg: "bg-emerald-50" },
          ].map(s => (
            <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <p className={`text-2xl font-extrabold ${s.color}`}>{loading ? "—" : s.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button onClick={() => setActiveTab("schools")}
            className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${activeTab === "schools" ? "border-[#0d1b3e] text-[#0d1b3e]" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            <School className="w-4 h-4" /> Schools <span className="text-xs bg-slate-100 px-1.5 rounded-full">{schools.length}</span>
          </button>
          <button onClick={() => setActiveTab("leads")}
            className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${activeTab === "leads" ? "border-[#0d1b3e] text-[#0d1b3e]" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            <MessageSquare className="w-4 h-4" /> Demo Leads <span className="text-xs bg-slate-100 px-1.5 rounded-full">{leads.length}</span>
          </button>
        </div>

        {/* Schools Tab */}
        {activeTab === "schools" && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="w-7 h-7 rounded-full border-2 border-[#e8c840] border-t-transparent animate-spin" />
              </div>
            ) : schools.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-slate-400">
                <School className="w-12 h-12 mb-3 opacity-20" />
                <p>No schools registered yet</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                    <th className="px-4 py-3 text-left font-medium">School</th>
                    <th className="px-4 py-3 text-left font-medium hidden sm:table-cell">Admin</th>
                    <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Email</th>
                    <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Slug</th>
                    <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Registered</th>
                    <th className="px-4 py-3 text-center font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {schools.map(sc => (
                    <tr key={sc.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800">{sc.schoolName || "—"}</p>
                        <p className="text-xs text-slate-400">ID: {sc.id}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 hidden sm:table-cell">{sc.name}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs hidden md:table-cell">{sc.email}</td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">{sc.schoolSlug}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400 hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {sc.createdAt ? new Date(sc.createdAt).toLocaleDateString("en-IN") : "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => deleteSchool(sc.id, sc.schoolName || sc.name)}
                          className="text-red-400 hover:text-red-600 transition-colors p-1.5 rounded hover:bg-red-50">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Leads Tab */}
        {activeTab === "leads" && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="w-7 h-7 rounded-full border-2 border-[#e8c840] border-t-transparent animate-spin" />
              </div>
            ) : leads.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-slate-400">
                <MessageSquare className="w-12 h-12 mb-3 opacity-20" />
                <p>No demo leads yet</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                    <th className="px-4 py-3 text-left font-medium">Contact</th>
                    <th className="px-4 py-3 text-left font-medium">School</th>
                    <th className="px-4 py-3 text-left font-medium hidden sm:table-cell">Phone</th>
                    <th className="px-4 py-3 text-left font-medium hidden md:table-cell">City / Size</th>
                    <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Date</th>
                    <th className="px-4 py-3 text-center font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map(l => (
                    <tr key={l.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800">{l.name}</p>
                        <p className="text-xs text-slate-400">{l.email || "—"}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{l.schoolName}</td>
                      <td className="px-4 py-3 text-slate-600 hidden sm:table-cell font-mono text-xs">{l.phone}</td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <p className="text-slate-600 text-xs">{l.city || "—"}</p>
                        {l.schoolSize && <p className="text-slate-400 text-xs">{l.schoolSize} students</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400 hidden lg:table-cell">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {l.createdAt ? new Date(l.createdAt).toLocaleDateString("en-IN") : "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Select value={l.status} onValueChange={v => updateLeadStatus(l.id, v)}>
                          <SelectTrigger className={`h-7 text-xs px-2 rounded-full border-0 font-semibold w-28 ${STATUS_COLORS[l.status] || "bg-slate-100 text-slate-600"}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">New</SelectItem>
                            <SelectItem value="contacted">Contacted</SelectItem>
                            <SelectItem value="demo_done">Demo Done</SelectItem>
                            <SelectItem value="converted">Converted</SelectItem>
                            <SelectItem value="lost">Lost</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

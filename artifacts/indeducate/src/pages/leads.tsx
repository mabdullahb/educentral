import { useState, useEffect } from "react";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Phone, Mail, School, MapPin, Users, Clock, CheckCircle2, XCircle, RefreshCw, Inbox } from "lucide-react";

type Lead = {
  id: number;
  name: string;
  phone: string;
  schoolName: string;
  email?: string;
  city?: string;
  schoolSize?: string;
  status: string;
  notes?: string;
  createdAt: string;
};

const SIZE_LABELS: Record<string, string> = {
  "under100": "< 100 students",
  "100-300": "100–300 students",
  "300-600": "300–600 students",
  "600plus": "600+ students",
};

const STATUS_STYLES: Record<string, string> = {
  new:       "bg-blue-100 text-blue-700",
  contacted: "bg-amber-100 text-amber-700",
  converted: "bg-emerald-100 text-emerald-700",
  dropped:   "bg-slate-100 text-slate-500",
};

export default function Leads() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const headers = getAuthHeaders() as Record<string, string>;

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/demo-leads", { headers });
      const data = await res.json();
      setLeads(Array.isArray(data) ? [...data].reverse() : []);
    } catch {
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeads(); }, []);

  const updateStatus = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/demo-leads/${id}`, {
        method: "PATCH",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Update failed");
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
      toast({ title: "Status updated", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch {
      toast({ title: "Failed to update status", variant: "destructive" });
    } finally {
      setUpdatingId(null);
    }
  };

  const totalNew = leads.filter(l => l.status === "new").length;
  const totalContacted = leads.filter(l => l.status === "contacted").length;
  const totalConverted = leads.filter(l => l.status === "converted").length;

  const formatDate = (s: string) => {
    try { return new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch { return s; }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Demo Leads</h1>
          <p className="text-sm text-slate-400 mt-0.5">{leads.length} total enquiries received</p>
        </div>
        <button onClick={fetchLeads} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 border border-slate-200 bg-white px-3 py-1.5 rounded-lg transition-colors">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "New Leads", value: totalNew, color: "text-blue-600 bg-blue-50 border-blue-100" },
          { label: "Contacted", value: totalContacted, color: "text-amber-600 bg-amber-50 border-amber-100" },
          { label: "Converted", value: totalConverted, color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border p-4 ${s.color}`}>
            <p className="text-2xl font-extrabold">{s.value}</p>
            <p className="text-xs font-semibold mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Leads table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1.2fr] gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          <span>School / Contact</span>
          <span>Location & Size</span>
          <span>Phone</span>
          <span>Received</span>
          <span>Status</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8c840]" />
          </div>
        ) : !leads.length ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Inbox className="w-12 h-12 mb-3 opacity-30" />
            <p className="font-medium text-sm text-slate-500">No demo requests yet</p>
            <p className="text-xs mt-1">When schools fill the "Book Free Demo" form, they'll appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {leads.map(lead => (
              <div key={lead.id} className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1.2fr] gap-3 items-center px-4 py-3 hover:bg-slate-50 transition-colors">

                {/* School + contact */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#0d1b3e] text-[#e8c840] flex items-center justify-center font-bold text-sm shrink-0">
                      {lead.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 text-sm truncate">{lead.name}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1 truncate">
                        <School className="w-3 h-3 shrink-0" />{lead.schoolName}
                      </p>
                    </div>
                  </div>
                  {lead.email && (
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-1 ml-10">
                      <Mail className="w-3 h-3 shrink-0" />{lead.email}
                    </p>
                  )}
                </div>

                {/* Location & size */}
                <div className="min-w-0 space-y-0.5">
                  {lead.city && (
                    <p className="text-sm text-slate-600 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />{lead.city}
                    </p>
                  )}
                  {lead.schoolSize && (
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Users className="w-3 h-3 shrink-0" />{SIZE_LABELS[lead.schoolSize] || lead.schoolSize}
                    </p>
                  )}
                  {!lead.city && !lead.schoolSize && <span className="text-slate-300 text-sm">—</span>}
                </div>

                {/* Phone */}
                <div>
                  <a href={`tel:${lead.phone}`} className="text-sm font-mono text-[#0d1b3e] hover:underline flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400 shrink-0" />{lead.phone}
                  </a>
                </div>

                {/* Date */}
                <div>
                  <p className="text-xs text-slate-500 flex items-start gap-1">
                    <Clock className="w-3 h-3 shrink-0 mt-0.5 text-slate-400" />
                    {formatDate(lead.createdAt)}
                  </p>
                </div>

                {/* Status selector */}
                <div className="flex flex-col gap-1.5">
                  <span className={`self-start text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize ${STATUS_STYLES[lead.status] || STATUS_STYLES.new}`}>
                    {lead.status}
                  </span>
                  <div className="flex gap-1 flex-wrap">
                    {lead.status !== "contacted" && (
                      <button disabled={updatingId === lead.id} onClick={() => updateStatus(lead.id, "contacted")}
                        className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-700 hover:bg-amber-200 font-semibold disabled:opacity-50 transition-colors">
                        Called
                      </button>
                    )}
                    {lead.status !== "converted" && (
                      <button disabled={updatingId === lead.id} onClick={() => updateStatus(lead.id, "converted")}
                        className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200 font-semibold disabled:opacity-50 transition-colors">
                        Converted
                      </button>
                    )}
                    {lead.status !== "dropped" && (
                      <button disabled={updatingId === lead.id} onClick={() => updateStatus(lead.id, "dropped")}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-500 hover:bg-slate-200 font-semibold disabled:opacity-50 transition-colors">
                        Drop
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

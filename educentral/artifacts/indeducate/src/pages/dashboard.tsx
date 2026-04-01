import { useGetDashboardStats, useGetRecentActivity } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { useGetMe } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import {
  CalendarCheck, Users, FileBarChart, Plus, BarChart2, IndianRupee,
  CheckCircle2, Clock, ArrowRight, Eye, Sparkles, Bot
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format, getHours } from "date-fns";

const greeting = () => {
  const h = getHours(new Date());
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
};

function useRealData(path: string) {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    fetch(`/api${path}`, { headers: getAuthHeaders() })
      .then(r => r.json())
      .then(setData)
      .catch(() => {});
  }, [path]);
  return data;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { data: stats, isLoading } = useGetDashboardStats({ request: { headers: getAuthHeaders() } });
  const { data: activities } = useGetRecentActivity({ request: { headers: getAuthHeaders() } });
  const { data: user } = useGetMe({ request: { headers: getAuthHeaders() } });

  const attendanceChart = useRealData("/dashboard/attendance-trend");
  const feeChart = useRealData("/dashboard/fee-trend");

  const schoolGreeting = user?.schoolName || user?.name || "Principal";
  const today = format(new Date(), "EEEE, MMMM d, yyyy");

  const totalStudents = stats?.totalStudents ?? 0;
  const totalTeachers = stats?.totalTeachers ?? 0;
  const attendanceRate = stats?.attendanceToday ?? 0;
  const presentToday = stats?.attendanceTodayPresent ?? 0;
  const totalMarked = stats?.attendanceTodayTotal ?? 0;
  const feesCollected = stats?.feesCollectedThisMonth ?? 0;
  const feesPending = stats?.feesPendingThisMonth ?? 0;
  const feesTotal = feesCollected + feesPending;
  const feeCollectionRate = feesTotal > 0 ? Math.round((feesCollected / feesTotal) * 100) : 0;

  const formatAmount = (n: number) => {
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
    if (n >= 1000) return `₹${(n / 1000).toFixed(0)}k`;
    return `₹${n}`;
  };

  const avatarColors = ["bg-blue-100 text-blue-600","bg-purple-100 text-purple-600","bg-green-100 text-green-600","bg-amber-100 text-amber-600","bg-pink-100 text-pink-600"];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{greeting()}, {schoolGreeting}</h1>
        <p className="text-sm text-slate-400 mt-0.5">{today}</p>
      </div>

      {/* Banner */}
      {totalStudents === 0 ? (
        <div className="flex items-center gap-2 bg-[#e8c840]/10 border border-[#e8c840]/40 rounded-xl px-4 py-3">
          <span className="text-lg">👋</span>
          <span className="text-sm font-medium text-slate-800">Welcome! Start by adding your <strong>classes</strong>, then add <strong>students</strong>, <strong>teachers</strong>, and <strong>fees</strong>.</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span className="text-sm font-medium text-emerald-800">All caught up today</span>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
        {[
          { label: "Total Students", value: totalStudents, suffix: "" },
          { label: "Total Teachers", value: totalTeachers, suffix: "" },
          { label: "Attendance Today", value: totalMarked > 0 ? `${presentToday}/${totalMarked}` : "—", suffix: totalMarked > 0 ? ` (${attendanceRate}%)` : "" },
          { label: "Fee Collection", value: feesTotal > 0 ? feeCollectionRate : "—", suffix: feesTotal > 0 ? "%" : "" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 px-4 py-3">
            <span className="text-slate-500">{s.label} </span>
            <span className="font-bold text-slate-800">{s.value}{s.suffix}</span>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Quick Actions</p>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "Mark Attendance", icon: <CalendarCheck className="w-5 h-5" />, href: "/app/attendance" },
            { label: "Enter Results", icon: <FileBarChart className="w-5 h-5" />, href: "/app/results" },
            { label: "Add Student", icon: <Plus className="w-5 h-5" />, href: "/app/students" },
            { label: "View Reports", icon: <BarChart2 className="w-5 h-5" />, href: "/app/fees" },
          ].map(a => (
            <button key={a.label} onClick={() => setLocation(a.href)}
              className="flex flex-col items-center gap-2 bg-white border border-slate-200 rounded-xl px-5 py-4 text-xs font-semibold text-slate-700 hover:border-[#e8c840] hover:shadow-sm transition-all min-w-[90px]">
              <span className="text-slate-500">{a.icon}</span>
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* AI Assistant Banner */}
      <button
        onClick={() => setLocation("/app/ai")}
        className="w-full text-left bg-[#0d1b3e] hover:bg-[#182848] rounded-xl p-4 flex items-center gap-4 transition-colors border border-[#1e3060] shadow-md group"
      >
        <div className="w-12 h-12 rounded-xl bg-[#e8c840]/15 border border-[#e8c840]/30 flex items-center justify-center shrink-0">
          <Sparkles className="w-6 h-6 text-[#e8c840]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white text-sm flex items-center gap-2">
            AI-Powered Smart Assistant
            <span className="text-[10px] font-bold bg-[#e8c840]/20 text-[#e8c840] px-1.5 py-0.5 rounded uppercase tracking-wide">New</span>
          </p>
          <p className="text-white/50 text-xs mt-0.5">Ask your dashboard questions — get instant answers about fees, attendance, results and more.</p>
        </div>
        <ArrowRight className="w-5 h-5 text-white/30 group-hover:text-[#e8c840] transition-colors shrink-0" />
      </button>

      {/* Today's Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h2 className="text-sm font-bold text-slate-700 mb-4">Today's Summary</h2>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">Today's Attendance</span>
              <span className="font-semibold text-slate-800">
                {totalMarked > 0
                  ? `${presentToday}/${totalMarked} students present (${attendanceRate}%)`
                  : "No attendance marked yet"}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3">
              <div className="bg-[#e8c840] h-3 rounded-full transition-all" style={{ width: `${attendanceRate}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">Fee Collection This Month</span>
              <span className="font-semibold text-slate-800">
                {feesTotal > 0
                  ? `${formatAmount(feesCollected)} / ${formatAmount(feesTotal)} (${feeCollectionRate}%)`
                  : "No fees recorded yet"}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3">
              <div className="bg-[#0d1b3e] h-3 rounded-full transition-all" style={{ width: `${feeCollectionRate}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-slate-700">Attendance Trend</h2>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span>Last 7 days</span>
              <button onClick={() => setLocation("/app/attendance")} className="text-[#e8c840] font-semibold hover:underline">View all</button>
            </div>
          </div>
          <div className="h-40">
            {!attendanceChart || attendanceChart.every((d: any) => d.present === 0 && d.absent === 0) ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No attendance data yet. Start marking daily attendance.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceChart} barSize={16}>
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                  <Bar dataKey="present" fill="#e8c840" radius={[3,3,0,0]} name="Present" />
                  <Bar dataKey="absent" fill="#0d1b3e" radius={[3,3,0,0]} name="Absent" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-slate-700">Monthly Fee Collection</h2>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-slate-500"><span className="w-2.5 h-2.5 rounded-sm bg-[#e8c840] inline-block" />Collected</span>
              <span className="flex items-center gap-1 text-slate-500"><span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block" />Due</span>
              <button onClick={() => setLocation("/app/fees")} className="text-[#e8c840] font-semibold hover:underline">View all</button>
            </div>
          </div>
          <div className="h-40">
            {!feeChart || feeChart.every((d: any) => d.collected === 0 && d.due === 0) ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No fee data yet. Add fee records to see the trend.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feeChart} barSize={16}>
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                    formatter={(v: number) => [formatAmount(v), ""]} />
                  <Bar dataKey="collected" fill="#e8c840" radius={[3,3,0,0]} name="Collected" />
                  <Bar dataKey="due" fill="#0d1b3e" radius={[3,3,0,0]} name="Due" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity + Top Students */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-slate-700">Recent Activity</h2>
          </div>
          <div className="space-y-0">
            {(!Array.isArray(activities) || !activities.length) && (
              <p className="text-sm text-slate-400 py-8 text-center">No activity yet. Start by adding classes and students.</p>
            )}
            {(Array.isArray(activities) ? activities.slice(0, 7) : []).map((a: any) => (
              <div key={a.id} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${a.type === "fee" ? "bg-[#e8c840]" : a.type === "student" ? "bg-blue-400" : a.type === "result" ? "bg-purple-400" : "bg-emerald-400"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 truncate">{a.message}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-slate-700">Top Students</h2>
            <button onClick={() => setLocation("/app/results")} className="text-xs text-[#e8c840] font-semibold hover:underline">View results</button>
          </div>
          <div className="space-y-0">
            <p className="text-sm text-slate-400 py-8 text-center">No results yet. Enter exam marks to see top students.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

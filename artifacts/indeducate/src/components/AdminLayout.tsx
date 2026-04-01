import React, { useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import {
  LayoutDashboard, Users, GraduationCap, CalendarCheck,
  FileBarChart, IndianRupee, HandCoins, Bot, LogOut,
  BookOpen, Clock, UserCog, BarChart3, Bell, Settings,
  MessageSquare, Megaphone, Menu, X, ChevronRight, Home, PhoneCall
} from "lucide-react";
import { getAuthHeaders, logout } from "@/lib/auth";
import { useGetMe } from "@workspace/api-client-react";
import { useLocation as useWLocation } from "wouter";

const NavItem = ({
  href, icon, label, onClick
}: { href: string; icon: React.ReactNode; label: string; onClick?: () => void }) => {
  const [isActive] = useRoute(href);
  return (
    <Link href={href} onClick={onClick}>
      <div className={`flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer text-sm transition-colors ${
        isActive ? "bg-[#e8c840]/15 text-[#e8c840] font-semibold" : "text-slate-400 hover:bg-white/5 hover:text-white"
      }`}>
        <span className={isActive ? "text-[#e8c840]" : "text-slate-500"}>{icon}</span>
        <span>{label}</span>
      </div>
    </Link>
  );
};

const SectionLabel = ({ label }: { label: string }) => (
  <div className="px-3 pt-5 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</div>
);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useWLocation();
  const token = localStorage.getItem("educentral_token");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();

  const { data: user, isError } = useGetMe({
    request: { headers: getAuthHeaders() }
  });

  React.useEffect(() => {
    if (!token || isError) {
      localStorage.removeItem("educentral_token");
      setLocation("/login");
    }
  }, [token, isError, setLocation]);

  if (!token) return null;

  const schoolName = user?.schoolName || "Guru Vishwamitra Vidyalaya";
  const userName = user?.name || "Demo";

  const routeToLabel: Record<string, string> = {
    "/app/dashboard": "Dashboard",
    "/app/students": "Students",
    "/app/classes": "Classes",
    "/app/attendance": "Attendance",
    "/app/results": "Results",
    "/app/fees": "Fees",
    "/app/payroll": "Payroll",
    "/app/expenses": "Expenses",
    "/app/teachers": "Teachers",
    "/app/schedule": "Schedule",
    "/app/leave": "Leave",
    "/app/notifications": "Notifications",
    "/app/social-posts": "Social Posts",
    "/app/settings": "Settings",
    "/app/ai": "AI Assistant",
    "/app/leads": "Demo Leads",
  };
  const currentLabel = routeToLabel[location] || "Dashboard";

  const close = () => setMobileOpen(false);

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-[#0d1b3e] border-b border-white/10 px-4 py-2 text-xs text-white/70 shrink-0 z-50">
        <span>You're signed in to <span className="text-white font-semibold">EduCentral</span>.</span>
        <div className="flex items-center gap-2">
          <Link href="/">
            <button className="flex items-center gap-1 border border-white/20 px-3 py-1 rounded text-xs hover:bg-white/10 transition-colors">
              <Home className="w-3 h-3" /> Back to Home
            </button>
          </Link>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={close} />
        )}

        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-60 bg-[#0d1b3e] text-white flex flex-col shrink-0
          transition-transform duration-200
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}>
          {/* Logo */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#e8c840] flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4 text-[#0d1b3e]" />
              </div>
              <span className="font-bold text-base">EduCentral</span>
            </div>
            <button className="lg:hidden text-white/60" onClick={close}><X className="w-4 h-4" /></button>
          </div>

          {/* School info */}
          <div className="px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <p className="text-white font-semibold text-sm truncate flex-1">{schoolName}</p>
              <span className="text-[10px] font-bold bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded uppercase shrink-0">Demo</span>
            </div>
            <button className="text-[#e8c840] text-xs mt-0.5 hover:underline">Demo Portal</button>
          </div>

          {/* Nav */}
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
            <SectionLabel label="Overview" />
            <NavItem href="/app/dashboard" icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" onClick={close} />

            <SectionLabel label="Academics" />
            <NavItem href="/app/students" icon={<Users className="w-4 h-4" />} label="Students" onClick={close} />
            <NavItem href="/app/classes" icon={<BookOpen className="w-4 h-4" />} label="Classes" onClick={close} />
            <NavItem href="/app/attendance" icon={<CalendarCheck className="w-4 h-4" />} label="Attendance" onClick={close} />
            <NavItem href="/app/results" icon={<FileBarChart className="w-4 h-4" />} label="Results" onClick={close} />

            <SectionLabel label="Finance" />
            <NavItem href="/app/fees" icon={<IndianRupee className="w-4 h-4" />} label="Fees" onClick={close} />
            <NavItem href="/app/payroll" icon={<HandCoins className="w-4 h-4" />} label="Payroll" onClick={close} />
            <NavItem href="/app/expenses" icon={<BarChart3 className="w-4 h-4" />} label="Expenses" onClick={close} />

            <SectionLabel label="Staff & Ops" />
            <NavItem href="/app/teachers" icon={<UserCog className="w-4 h-4" />} label="Teachers" onClick={close} />
            <NavItem href="/app/schedule" icon={<Clock className="w-4 h-4" />} label="Schedule" onClick={close} />
            <NavItem href="/app/leave" icon={<CalendarCheck className="w-4 h-4" />} label="Leave" onClick={close} />

            <SectionLabel label="Communication" />
            <NavItem href="/app/notifications" icon={<Bell className="w-4 h-4" />} label="Notifications" onClick={close} />
            <NavItem href="/app/social-posts" icon={<Megaphone className="w-4 h-4" />} label="Social Posts" onClick={close} />

            <SectionLabel label="Sales / CRM" />
            <NavItem href="/app/leads" icon={<PhoneCall className="w-4 h-4" />} label="Demo Leads" onClick={close} />

            <SectionLabel label="A/I Settings" />
            <NavItem href="/app/ai" icon={<Bot className="w-4 h-4" />} label="AI Assistant" onClick={close} />
            <NavItem href="/app/settings" icon={<Settings className="w-4 h-4" />} label="Settings" onClick={close} />
          </div>

          {/* User */}
          <div className="p-3 border-t border-white/10 flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#e8c840]/20 text-[#e8c840] flex items-center justify-center text-sm font-bold shrink-0">
              {userName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{userName}</p>
              <p className="text-[10px] text-slate-400">Demo Visitor</p>
            </div>
            <button onClick={logout} className="text-slate-400 hover:text-white transition-colors p-1">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top bar */}
          <header className="bg-white border-b border-slate-200 shrink-0">
            <div className="flex items-center justify-between px-4 py-2.5">
              <div className="flex items-center gap-3">
                <button className="lg:hidden text-slate-600" onClick={() => setMobileOpen(true)}>
                  <Menu className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>EduCentral</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-slate-800 font-medium">{currentLabel}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <button className="p-1.5 hover:bg-slate-100 rounded-lg"><Bell className="w-4 h-4" /></button>
                <button onClick={logout} className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs hover:bg-slate-50 text-slate-600">
                  <LogOut className="w-3 h-3" /> Logout
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-5 bg-slate-50">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}


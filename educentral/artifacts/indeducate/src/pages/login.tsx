import { useState } from "react";
import { useLocation } from "wouter";
import { GraduationCap, ArrowRight, Lock, Mail, User, Building2, CheckCircle2, ChevronLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [tab, setTab] = useState<"login" | "signup">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  const [signupName, setSignupName] = useState("");
  const [signupSchool, setSignupSchool] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirm, setSignupConfirm] = useState("");
  const [showSignupPw, setShowSignupPw] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      localStorage.setItem("educentral_token", data.token);
      toast({ title: "Welcome back!", description: "Redirecting to your school dashboard." });
      setLocation("/app/dashboard");
    } catch (err: any) {
      toast({ title: "Login Failed", description: err.message || "Please check your credentials.", variant: "destructive" });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signupPassword !== signupConfirm) {
      toast({ title: "Passwords don't match", variant: "destructive" });
      return;
    }
    if (signupPassword.length < 6) {
      toast({ title: "Password too short", description: "Use at least 6 characters.", variant: "destructive" });
      return;
    }
    setSignupLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: signupEmail, password: signupPassword, schoolName: signupSchool, name: signupName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      localStorage.setItem("educentral_token", data.token);
      toast({ title: "Account created!", description: "Welcome to EduCentral." });
      setLocation("/app/dashboard");
    } catch (err: any) {
      toast({ title: "Sign Up Failed", description: err.message, variant: "destructive" });
    } finally {
      setSignupLoading(false);
    }
  };

  const tryDemo = () => {
    const token = btoa(JSON.stringify({ id: 1, role: "admin", schoolName: "EduCentral Demo School", schoolSlug: "sunrise-academy" }));
    localStorage.setItem("educentral_token", token);
    setLocation("/app/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0d1b3e] flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-[#e8c840]" />
          </div>
          <span className="font-bold text-[#0d1b3e] text-lg">EduCentral</span>
        </div>
        <button onClick={() => setLocation("/")} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to Home
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-4xl grid lg:grid-cols-2 gap-0 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
        >
          {/* Left panel */}
          <div className="bg-[#0d1b3e] p-10 flex-col justify-between hidden lg:flex">
            <div>
              <div className="flex items-center gap-2 mb-10">
                <div className="w-9 h-9 rounded-xl bg-[#e8c840] flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-[#0d1b3e]" />
                </div>
                <span className="font-bold text-white text-xl">EduCentral</span>
              </div>
              <h2 className="text-3xl font-extrabold text-white leading-tight mb-4">
                Your school.<br />
                <span className="text-[#e8c840]">All in one place.</span>
              </h2>
              <p className="text-white/60 text-base leading-relaxed mb-8">
                Access your school's dashboard — fees, attendance, results, payroll and more.
              </p>
              <div className="space-y-4">
                {[
                  "Real-time attendance tracking",
                  "Fee collection & payment records",
                  "Exam results & report cards",
                  "Staff payroll management",
                ].map((f, i) => (
                  <div key={i} className="flex items-center gap-3 text-white/80 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#e8c840] shrink-0" />
                    {f}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <button
                onClick={tryDemo}
                className="w-full mt-8 border border-white/20 text-white/70 hover:text-white hover:bg-white/10 text-sm rounded-xl px-4 py-3 transition-colors"
              >
                Try Live Demo (No sign up needed)
              </button>
              <p className="text-white/30 text-xs mt-4">© 2026 EduCentral. India's AI School Management System.</p>
            </div>
          </div>

          {/* Right panel */}
          <div className="p-8 sm:p-12 flex flex-col justify-center">
            <div className="lg:hidden flex items-center gap-2 mb-6 justify-center">
              <div className="w-8 h-8 rounded-lg bg-[#0d1b3e] flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-[#e8c840]" />
              </div>
              <span className="font-bold text-[#0d1b3e] text-lg">EduCentral</span>
            </div>

            {/* Tabs */}
            <div className="flex bg-slate-100 rounded-xl p-1 mb-7">
              <button
                onClick={() => setTab("login")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-all ${tab === "login" ? "bg-white text-[#0d1b3e] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                Sign In
              </button>
              <button
                onClick={() => setTab("signup")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-all ${tab === "signup" ? "bg-white text-[#0d1b3e] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                Create Account
              </button>
            </div>

            {tab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="principal@school.com"
                      className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-[#0d1b3e] text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 pr-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-[#0d1b3e] text-sm"
                      required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full h-12 rounded-xl bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white font-bold text-base shadow-lg group"
                >
                  {loginLoading ? "Signing in..." : (
                    <>Sign In to Dashboard <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </Button>

                <div className="lg:hidden mt-1">
                  <button type="button" onClick={tryDemo} className="w-full border border-slate-200 text-slate-500 hover:text-slate-700 text-sm rounded-xl px-4 py-2.5 transition-colors">
                    Try Live Demo (No sign up needed)
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Your Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      value={signupName}
                      onChange={e => setSignupName(e.target.value)}
                      placeholder="Abdullah Khan"
                      className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-[#0d1b3e] text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">School Name</label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      value={signupSchool}
                      onChange={e => setSignupSchool(e.target.value)}
                      placeholder="Sunrise Academy"
                      className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-[#0d1b3e] text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      type="email"
                      value={signupEmail}
                      onChange={e => setSignupEmail(e.target.value)}
                      placeholder="principal@school.com"
                      className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-[#0d1b3e] text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      type={showSignupPw ? "text" : "password"}
                      value={signupPassword}
                      onChange={e => setSignupPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="pl-10 pr-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-[#0d1b3e] text-sm"
                      required
                    />
                    <button type="button" onClick={() => setShowSignupPw(!showSignupPw)} className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600">
                      {showSignupPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      type="password"
                      value={signupConfirm}
                      onChange={e => setSignupConfirm(e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-[#0d1b3e] text-sm"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={signupLoading}
                  className="w-full h-12 rounded-xl bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white font-bold text-base shadow-lg group"
                >
                  {signupLoading ? "Creating account..." : (
                    <>Create My School Account <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </Button>

                <p className="text-xs text-center text-slate-400">Your data is private and secure. No credit card needed.</p>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

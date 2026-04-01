import { useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, Shield, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const API = import.meta.env.BASE_URL.replace(/\/$/, "") + "/api";

export default function SuperAdminLogin() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/superadmin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      localStorage.setItem("educentral_sa_token", data.token);
      setLocation("/superadmin/dashboard");
    } catch {
      setError("Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060d1f] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#e8c840]/10 border border-[#e8c840]/20 mb-4">
            <Shield className="w-7 h-7 text-[#e8c840]" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Owner Portal</h1>
          <p className="text-white/40 text-sm mt-1">EduCentral System Administration</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wide">Owner Email</label>
            <Input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="owner@educentral.in"
              required
              className="bg-white/5 border-white/10 text-white placeholder:text-white/25 focus:border-[#e8c840]/50 rounded-lg h-11"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wide">Password</label>
            <div className="relative">
              <Input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="bg-white/5 border-white/10 text-white placeholder:text-white/25 focus:border-[#e8c840]/50 rounded-lg h-11 pr-10"
              />
              <button type="button" onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5 text-sm text-red-400">{error}</div>
          )}

          <Button type="submit" disabled={loading}
            className="w-full h-11 bg-[#e8c840] hover:bg-[#d4b430] text-[#0d1b3e] font-bold rounded-lg text-sm gap-2">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</> : <><Shield className="w-4 h-4" /> Sign in to Owner Portal</>}
          </Button>
        </form>

        <p className="text-center text-white/20 text-xs mt-8">
          This portal is only for the app owner.
        </p>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  GraduationCap, CheckCircle2, ChevronDown, ChevronUp,
  MessageCircle, X, Users, IndianRupee,
  FileText, Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  WHATSAPP_URL, TESTIMONIALS, FAQ,
  PRICING_HEADING, PRICING_SUBTEXT,
  FOOTER_TAGLINE, FOOTER_YEAR, WEBSITE_URL,
} from "@/lib/site-config";

const INDIAN_CITIES = ["Delhi","Mumbai","Bengaluru","Hyderabad","Chennai","Kolkata","Pune","Ahmedabad","Jaipur","Lucknow","Noida","Gurgaon","Kanpur","Nagpur","Indore","Bhopal","Patna","Coimbatore","Vadodara","Other"];

export default function Landing() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [form, setForm] = useState({ name: "", school: "", phone: "", email: "", city: "", size: "" });
  const [sending, setSending] = useState(false);

  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setMobileOpen(false); };
  const goToDemo = () => {
    const token = btoa(JSON.stringify({ id: 1, role: "admin", schoolName: "EduCentral Demo School" }));
    localStorage.setItem("educentral_token", token);
    setLocation("/app/dashboard");
  };

  const submitDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.city) { toast({ title: "Please select a city", variant: "destructive" }); return; }
    setSending(true);
    try {
      const res = await fetch("/api/demo-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Server error");
      setDemoOpen(false);
      setForm({ name: "", school: "", phone: "", email: "", city: "", size: "" });
      toast({ title: "Demo booked!", description: "Our team will call you within 24 hours.", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch {
      toast({ title: "Something went wrong", description: "Please WhatsApp us directly.", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1b3e] font-sans antialiased">

      {/* ── DEMO MODAL ───────────────────────────────────────── */}
      <AnimatePresence>
        {demoOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setDemoOpen(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
              <div className="bg-[#0d1b3e] p-6 text-white">
                <button onClick={() => setDemoOpen(false)} className="absolute top-4 right-4 text-white/60 hover:text-white"><X className="w-5 h-5" /></button>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-[#e8c840] flex items-center justify-center"><GraduationCap className="w-4 h-4 text-[#0d1b3e]" /></div>
                  <span className="font-bold text-lg">EduCentral</span>
                </div>
                <h2 className="text-xl font-bold">Book Your Free Demo</h2>
                <p className="text-white/60 text-sm mt-1">Our team will call you within 24 hours to set up a personalised demo.</p>
              </div>
              <form onSubmit={submitDemo} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Your Name *</label>
                    <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Abdullah Khan" className="rounded-lg" required />
                  </div>
                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Phone *</label>
                    <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 98765 43210" className="rounded-lg" required />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">School Name *</label>
                  <Input value={form.school} onChange={e => setForm({...form, school: e.target.value})} placeholder="Sunrise Academy" className="rounded-lg" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Email</label>
                  <Input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="principal@school.com" type="email" className="rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">City *</label>
                    <Select value={form.city} onValueChange={v => setForm({...form, city: v})}>
                      <SelectTrigger className="rounded-lg"><SelectValue placeholder="Select City" /></SelectTrigger>
                      <SelectContent>{INDIAN_CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">School Size</label>
                    <Select value={form.size} onValueChange={v => setForm({...form, size: v})}>
                      <SelectTrigger className="rounded-lg"><SelectValue placeholder="Students" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="under100">Under 100</SelectItem>
                        <SelectItem value="100-300">100–300</SelectItem>
                        <SelectItem value="300-600">300–600</SelectItem>
                        <SelectItem value="600plus">600+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-3 pt-1">
                  <Button type="button" variant="outline" onClick={() => setDemoOpen(false)} className="flex-1 rounded-lg">Cancel</Button>
                  <Button type="submit" disabled={sending} className="flex-1 rounded-lg bg-[#e8c840] hover:bg-yellow-400 text-[#0d1b3e] font-bold">
                    {sending ? "Booking..." : "Book Free Demo"}
                  </Button>
                </div>
                <p className="text-xs text-center text-slate-400">No credit card required · Free forever to try</p>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── NAV ──────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0d1b3e]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#e8c840] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-[#0d1b3e]" />
            </div>
            <span className="text-white font-bold text-lg">EduCentral</span>
          </div>


          {/* Desktop right */}
          <div className="hidden md:flex items-center gap-1">
            <button onClick={goToDemo} className="text-sm text-white/70 hover:text-white border border-white/20 rounded-full px-4 py-2 transition-colors">Try Live Demo</button>
            <button onClick={() => setLocation("/login")} className="ml-1 bg-[#e8c840] hover:bg-yellow-300 text-[#0d1b3e] font-bold text-sm rounded-full px-5 py-2 transition-colors">Sign In</button>
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-white p-1">
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#0d1b3e] border-t border-white/10 px-4 py-4 space-y-3">
            {[["Features","features"],["Pricing","pricing"],["Testimonials","testimonials"],["FAQ","faq"]].map(([l,id]) => (
              <button key={id} onClick={() => scrollTo(id)} className="block w-full text-left text-white/80 hover:text-white py-2 text-sm">{l}</button>
            ))}
            <div className="pt-2 grid grid-cols-2 gap-2">
              <Button onClick={() => { setDemoOpen(true); setMobileOpen(false); }} className="bg-[#e8c840] text-[#0d1b3e] font-bold rounded-full">Book Demo</Button>
              <Button onClick={goToDemo} variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full">Try Live Demo</Button>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="bg-[#0d1b3e] pt-14 pb-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 text-white/90 text-sm mb-6">
                <span className="w-2 h-2 rounded-full bg-[#e8c840]" />
                Built for Indian Schools
              </div>

              <h1 className="text-[2.6rem] sm:text-5xl font-extrabold text-white leading-[1.12] mb-5">
                India's first <span className="text-[#e8c840]">AI-powered</span> school management system
              </h1>

              <p className="text-white/70 text-lg leading-relaxed mb-8 max-w-xl mx-auto">
                EduCentral helps school owners and admins run daily operations with built-in AI for student progress reports, parent notices, and day-to-day questions — plus fees, attendance, report cards, payroll, and more.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-7 justify-center">
                <button onClick={() => setDemoOpen(true)}
                  className="bg-[#e8c840] hover:bg-yellow-300 text-[#0d1b3e] font-bold text-base rounded-full px-7 py-3 transition-colors shadow-lg shadow-yellow-500/20">
                  Book Free Demo
                </button>
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20b55e] text-white font-bold text-base rounded-full px-7 py-3 transition-colors shadow-lg shadow-green-500/20">
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp Us
                </a>
                <button onClick={goToDemo}
                  className="flex items-center justify-center gap-2 border border-white/25 text-white hover:bg-white/10 font-semibold text-base rounded-full px-7 py-3 transition-colors">
                  Try Live Demo
                </button>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/60 justify-center">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> No technical setup needed</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Works on mobile and desktop</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Made for Indian schools</span>
              </div>
            </motion.div>

          </div>

          {/* Feature highlights row */}
          <div className="mt-16 pt-10 border-t border-white/10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              {[
                { n: "< 3 min", l: "Setup Time" },
                { n: "AI-Powered", l: "Smart Assistant" },
                { n: "Mobile", l: "Works on Any Device" },
                { n: "CBSE / ICSE", l: "All Major Boards" },
              ].map(s => (
                <div key={s.l} className="text-center">
                  <div className="text-xl sm:text-2xl font-extrabold text-white">{s.n}</div>
                  <div className="text-white/40 text-xs mt-1">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY EDUCENTRAL ───────────────────────────────────── */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0d1b3e]">Why school owners choose EduCentral</h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: <IndianRupee className="w-5 h-5"/>, title: "Simplify Fee Collection", desc: "Track payments, dues and fee records all in one place." },
              { icon: <Users className="w-5 h-5"/>, title: "Reduce Paperwork", desc: "Student records, attendance, classes and staff from one dashboard." },
              { icon: <FileText className="w-5 h-5"/>, title: "Generate Results Faster", desc: "Enter marks, generate report cards and maintain academic records." },
              { icon: <MessageCircle className="w-5 h-5"/>, title: "AI-Powered Assistant", desc: "Ask your dashboard questions — get instant answers about fees, attendance and results." },
            ].map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:border-[#e8c840]/50 transition-all">
                <div className="w-11 h-11 rounded-xl bg-[#e8c840]/10 text-[#0d1b3e] flex items-center justify-center mb-4">{f.icon}</div>
                <h3 className="font-bold text-[#0d1b3e] text-base mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* ── TESTIMONIALS — hidden until you add real ones in site-config.ts ── */}
      {TESTIMONIALS.length > 0 && (
        <section id="testimonials" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0d1b3e]">What school teams say</h2>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="bg-slate-50 rounded-2xl p-7 border border-slate-100">
                  <span className="text-4xl text-slate-200 font-serif leading-none">"</span>
                  <p className="text-slate-700 text-sm leading-relaxed mt-1 mb-5">"{t.text}"</p>
                  <div>
                    <p className="font-bold text-[#0d1b3e] text-sm">{t.name}</p>
                    <p className="text-slate-500 text-xs">{t.role}</p>
                    <p className="text-[#0d1b3e]/60 text-xs font-medium mt-0.5">{t.school}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PRICING ──────────────────────────────────────────── */}
      <section id="pricing" className="py-20 bg-[#0d1b3e]">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">{PRICING_HEADING}</h2>
            <p className="text-white/50 mb-8">{PRICING_SUBTEXT}</p>
            <button onClick={() => setDemoOpen(true)}
              className="bg-[#e8c840] hover:bg-yellow-300 text-[#0d1b3e] font-bold rounded-full px-8 py-3.5 text-base transition-colors shadow-lg">
              Book Free Demo
            </button>
            <p className="text-white/30 text-sm mt-4">No credit card required</p>
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section id="faq" className="py-20 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0d1b3e]">Questions? We have answers.</h2>
          </motion.div>
          <div className="space-y-2">
            {FAQ.map((f, i) => (
              <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors">
                  <span className="font-semibold text-[#0d1b3e] text-sm pr-4">{f.q}</span>
                  {openFaq === i ? <ChevronUp className="w-4 h-4 text-[#e8c840] shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                </button>
                {openFaq === i && <div className="px-5 pb-5 text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-3">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ───────────────────────────────────────── */}
      <section id="contact" className="py-20 bg-[#0d1b3e]">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Ready to simplify school management?</h2>
            <p className="text-white/50 mb-8">See how EduCentral can help your school manage fees, attendance, results and daily operations better.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={() => setDemoOpen(true)}
                className="bg-[#e8c840] hover:bg-yellow-300 text-[#0d1b3e] font-bold rounded-full px-8 py-3.5 transition-colors">
                Book Free Demo
              </button>
              <button onClick={goToDemo}
                className="border border-white/25 text-white hover:bg-white/10 font-semibold rounded-full px-8 py-3.5 transition-colors">
                Try Live Demo
              </button>
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20b55e] text-white font-bold rounded-full px-8 py-3.5 transition-colors">
                <MessageCircle className="w-4 h-4" /> WhatsApp Us
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer className="bg-[#060e22] text-white/40 py-12">
        <div className="max-w-6xl mx-auto px-8 sm:px-12 w-full">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-10">

            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-[#e8c840] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4 text-[#0d1b3e]" />
                </div>
                <span className="text-white font-bold">EduCentral</span>
              </div>
              <p className="text-xs leading-relaxed mb-2">{FOOTER_TAGLINE}</p>
              <p className="text-xs">{WEBSITE_URL}</p>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-white font-semibold mb-3 text-sm">Support</h4>
              <ul className="space-y-2 text-xs">
                <li><a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">WhatsApp Support</a></li>
                <li><button onClick={() => scrollTo("faq")} className="hover:text-white transition-colors">FAQs</button></li>
                <li><button onClick={() => setDemoOpen(true)} className="hover:text-white transition-colors">Book a Demo</button></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-white font-semibold mb-3 text-sm">Company</h4>
              <ul className="space-y-2 text-xs">
                <li><a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><span className="cursor-default">Privacy Policy</span></li>
                <li><span className="cursor-default">Terms of Service</span></li>
              </ul>
            </div>

          </div>
          <div className="border-t border-white/10 pt-6 text-center text-xs w-full">
            <p>© {FOOTER_YEAR} EduCentral. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

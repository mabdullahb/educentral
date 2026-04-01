import { useState } from "react";
import { useGetPayroll, useMarkSalaryPaid, useCreatePayroll } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { HandCoins, CheckCircle2, Clock, Plus, X } from "lucide-react";
import { format } from "date-fns";

const DEPARTMENTS = ["Teaching", "Administration", "Support Staff", "Management", "IT", "Security", "Housekeeping"];

const emptyForm = {
  staffName: "", designation: "", department: "Teaching",
  basicSalary: "", hra: "", da: "", pf: "", esi: "",
};

export default function Payroll() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const { data: payroll, isLoading } = useGetPayroll(
    { month: currentMonth, year: currentYear },
    { request: { headers: getAuthHeaders() } }
  );

  const payMutation = useMarkSalaryPaid({ request: { headers: getAuthHeaders() } });
  const createMutation = useCreatePayroll({ request: { headers: getAuthHeaders() } });

  const handlePay = async (id: number) => {
    try {
      await payMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll"] });
      toast({ title: "Salary marked as paid", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        data: {
          ...form,
          basicSalary: Number(form.basicSalary),
          hra: Number(form.hra) || 0,
          da: Number(form.da) || 0,
          pf: Number(form.pf) || 0,
          esi: Number(form.esi) || 0,
          month: currentMonth,
          year: currentYear,
        }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll"] });
      setModalOpen(false);
      setForm(emptyForm);
      toast({ title: "Payroll record added", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch (err: any) {
      toast({ title: "Error adding record", description: err.message, variant: "destructive" });
    }
  };

  const totalBudget = payroll?.reduce((acc, curr) => acc + curr.netSalary, 0) || 0;
  const totalPaid = payroll?.filter(p => p.status === "paid").reduce((acc, curr) => acc + curr.netSalary, 0) || 0;

  const net = (f: typeof form) => {
    const basic = Number(f.basicSalary) || 0;
    const hra = Number(f.hra) || 0;
    const da = Number(f.da) || 0;
    const deductions = (Number(f.pf) || 0) + (Number(f.esi) || 0);
    return basic + hra + da - deductions;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Payroll & HR</h1>
          <p className="text-sm text-slate-400 mt-0.5">Staff salaries for {format(now, "MMMM yyyy")}</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white rounded-xl text-xs px-4 py-2 h-auto font-semibold">
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Payroll Record
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-slate-500 text-xs font-medium mb-1">Total Salary Budget</p>
          <h3 className="text-2xl font-bold text-[#0d1b3e]">₹{totalBudget.toLocaleString("en-IN")}</h3>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-slate-500 text-xs font-medium mb-1">Amount Disbursed</p>
          <h3 className="text-2xl font-bold text-emerald-600">₹{totalPaid.toLocaleString("en-IN")}</h3>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-slate-500 text-xs font-medium mb-1">Pending Disbursement</p>
          <h3 className="text-2xl font-bold text-amber-500">₹{(totalBudget - totalPaid).toLocaleString("en-IN")}</h3>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr_1fr_auto] gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          <span>Staff Name</span>
          <span>Designation</span>
          <span className="text-right">Basic</span>
          <span className="text-right">Deductions</span>
          <span className="text-right">Net Salary</span>
          <span className="text-center">Status</span>
          <span className="text-right pr-1">Action</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-7 h-7 rounded-full border-2 border-[#e8c840] border-t-transparent animate-spin" />
          </div>
        ) : !payroll?.length ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <HandCoins className="w-12 h-12 mb-3 opacity-20" />
            <p className="font-medium text-slate-500 mb-1">No payroll records for this month</p>
            <p className="text-xs">Click "Add Payroll Record" to add staff salary details</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {payroll.map(record => (
              <div key={record.id} className="grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr_1fr_auto] gap-2 items-center px-4 py-3 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#e8c840]/20 text-[#0d1b3e] flex items-center justify-center font-bold text-xs shrink-0">
                    {record.staffName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">{record.staffName}</p>
                    <p className="text-xs text-slate-400">{record.department}</p>
                  </div>
                </div>
                <div className="text-sm text-slate-600 truncate">{record.designation}</div>
                <div className="text-right font-mono text-sm text-slate-700">₹{record.basicSalary.toLocaleString("en-IN")}</div>
                <div className="text-right font-mono text-sm text-red-500">−₹{(record.deductions || 0).toLocaleString("en-IN")}</div>
                <div className="text-right font-mono text-sm font-bold text-[#0d1b3e]">₹{record.netSalary.toLocaleString("en-IN")}</div>
                <div className="flex justify-center">
                  {record.status === "paid" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="w-3 h-3" /> Paid
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                  )}
                </div>
                <div className="flex justify-end">
                  {record.status !== "paid" && (
                    <Button size="sm" onClick={() => handlePay(record.id)} disabled={payMutation.isPending}
                      className="bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white rounded-lg text-xs h-7 px-3">
                      <HandCoins className="w-3.5 h-3.5 mr-1" /> Pay
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Payroll Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[560px] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-xl font-bold text-[#0d1b3e]">Add Payroll Record</h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Staff Name <span className="text-red-500">*</span></label>
                  <Input value={form.staffName} onChange={e => setForm({ ...form, staffName: e.target.value })}
                    className="rounded-xl bg-slate-50" placeholder="e.g. Abdul Rahman" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Designation <span className="text-red-500">*</span></label>
                  <Input value={form.designation} onChange={e => setForm({ ...form, designation: e.target.value })}
                    className="rounded-xl bg-slate-50" placeholder="e.g. Senior Teacher" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Department</label>
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                    className="w-full text-sm border border-slate-200 rounded-xl bg-slate-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0d1b3e]/20">
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <div className="border-t pt-3">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Salary Components (₹)</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">Basic Salary <span className="text-red-500">*</span></label>
                    <Input type="number" min="0" value={form.basicSalary} onChange={e => setForm({ ...form, basicSalary: e.target.value })}
                      className="rounded-xl bg-slate-50" placeholder="e.g. 25000" required />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">HRA</label>
                    <Input type="number" min="0" value={form.hra} onChange={e => setForm({ ...form, hra: e.target.value })}
                      className="rounded-xl bg-slate-50" placeholder="0" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">DA (Dearness Allowance)</label>
                    <Input type="number" min="0" value={form.da} onChange={e => setForm({ ...form, da: e.target.value })}
                      className="rounded-xl bg-slate-50" placeholder="0" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">PF Deduction</label>
                    <Input type="number" min="0" value={form.pf} onChange={e => setForm({ ...form, pf: e.target.value })}
                      className="rounded-xl bg-slate-50" placeholder="0" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wide">ESI Deduction</label>
                    <Input type="number" min="0" value={form.esi} onChange={e => setForm({ ...form, esi: e.target.value })}
                      className="rounded-xl bg-slate-50" placeholder="0" />
                  </div>
                  <div className="space-y-1.5 flex flex-col justify-end">
                    <p className="text-xs font-bold text-slate-500 uppercase">Net Salary (Preview)</p>
                    <div className="bg-[#0d1b3e]/5 border border-[#0d1b3e]/10 rounded-xl px-3 py-2 font-bold text-[#0d1b3e] text-base">
                      ₹{net(form).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="rounded-xl">Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending} className="rounded-xl bg-[#0d1b3e] hover:bg-[#1a2d5a] text-white px-8">
                  {createMutation.isPending ? "Saving..." : "Add Record"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

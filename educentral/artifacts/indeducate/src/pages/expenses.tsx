import { IndianRupee, TrendingDown, Plus } from "lucide-react";

const EXPENSES = [
  { category: "Utilities", amount: 18500, date: "Mar 2026", note: "Electricity & Water" },
  { category: "Maintenance", amount: 12000, date: "Mar 2026", note: "Building repairs" },
  { category: "Stationery", amount: 8400, date: "Mar 2026", note: "Office & classroom supplies" },
  { category: "Transport", amount: 25000, date: "Mar 2026", note: "Bus fuel & maintenance" },
  { category: "Salary advance", amount: 15000, date: "Feb 2026", note: "Staff advance payment" },
];

export default function Expenses() {
  const total = EXPENSES.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Expenses</h1>
          <p className="text-sm text-slate-400 mt-0.5">Track school expenditures and budgets</p>
        </div>
        <button className="flex items-center gap-2 bg-[#0d1b3e] text-white text-sm font-semibold px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4" /> Add Expense
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
            <TrendingDown className="w-4 h-4 text-red-400" /> Total Expenses (March)
          </div>
          <div className="text-2xl font-bold text-slate-800">₹{total.toLocaleString("en-IN")}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
            <IndianRupee className="w-4 h-4 text-emerald-400" /> Budget Remaining
          </div>
          <div className="text-2xl font-bold text-emerald-700">₹{(80000 - total).toLocaleString("en-IN")}</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
              <th className="px-4 py-3 text-left font-medium">Category</th>
              <th className="px-4 py-3 text-left font-medium">Note</th>
              <th className="px-4 py-3 text-left font-medium">Date</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {EXPENSES.map((e, i) => (
              <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50">
                <td className="px-4 py-3 font-semibold text-slate-800">{e.category}</td>
                <td className="px-4 py-3 text-slate-500">{e.note}</td>
                <td className="px-4 py-3 text-slate-500">{e.date}</td>
                <td className="px-4 py-3 text-right font-bold text-red-600">−₹{e.amount.toLocaleString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Plus, AlertTriangle } from "lucide-react";

export default function Leave() {
  const [tab, setTab] = useState<"requests">("requests");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Leave Management</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage leave requests and staff leave policies</p>
        </div>
        <button className="flex items-center gap-2 bg-[#0d1b3e] text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#0d1b3e]/90 transition-colors">
          <Plus className="w-4 h-4" /> New Request
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button className="px-5 py-2.5 text-sm font-semibold border-b-2 border-[#0d1b3e] text-[#0d1b3e]">
          Requests
        </button>
      </div>

      {/* Warning */}
      <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm">
        <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
        <p className="text-amber-800">
          <strong>No academic year found.</strong> Please create an academic year in School Settings before managing leave policies.
        </p>
      </div>

      {/* Empty state */}
      <div className="bg-white border border-slate-200 rounded-xl flex flex-col items-center justify-center py-20 text-slate-400">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
          <Plus className="w-6 h-6 text-slate-300" />
        </div>
        <p className="font-medium text-slate-500 mb-1">No leave requests found</p>
        <p className="text-sm">Click "New Request" to submit a leave request</p>
      </div>
    </div>
  );
}

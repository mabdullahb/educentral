import { Bell, CheckCircle2, Clock, Info } from "lucide-react";
import { format, subHours, subDays } from "date-fns";

const NOTIFS = [
  { type: "attendance", title: "Attendance Saved", desc: "Class 5A attendance marked for today. 38 present, 4 absent.", time: subHours(new Date(), 1), read: false },
  { type: "fee", title: "Fee Payment Received", desc: "₹5,000 received from Usman Ali (ADM-001) for Term 1 fee.", time: subHours(new Date(), 3), read: false },
  { type: "result", title: "Results Entered", desc: "Term 1 Mathematics results entered for Class 5A.", time: subDays(new Date(), 1), read: true },
  { type: "info", title: "New Student Enrolled", desc: "Hira Raza has been enrolled in Class 3B.", time: subDays(new Date(), 2), read: true },
  { type: "attendance", title: "Low Attendance Alert", desc: "Class 2B attendance is below 75% this week. Please review.", time: subDays(new Date(), 3), read: true },
];

const icons: Record<string, React.ReactNode> = {
  attendance: <CalendarIcon />,
  fee: <FeeIcon />,
  result: <ResultIcon />,
  info: <Info className="w-4 h-4 text-blue-500" />,
};

function CalendarIcon() { return <CheckCircle2 className="w-4 h-4 text-emerald-500" />; }
function FeeIcon() { return <CheckCircle2 className="w-4 h-4 text-yellow-500" />; }
function ResultIcon() { return <CheckCircle2 className="w-4 h-4 text-purple-500" />; }

export default function Notifications() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Notifications</h1>
          <p className="text-sm text-slate-400 mt-0.5">Stay updated on school activity</p>
        </div>
        <button className="text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
          Mark all as read
        </button>
      </div>

      <div className="space-y-2">
        {NOTIFS.map((n, i) => (
          <div key={i} className={`flex items-start gap-3 bg-white border rounded-xl p-4 transition-all ${n.read ? "border-slate-200" : "border-[#e8c840]/40 bg-[#e8c840]/5"}`}>
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
              {icons[n.type]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className={`text-sm font-semibold ${n.read ? "text-slate-700" : "text-slate-900"}`}>{n.title}</p>
                {!n.read && <span className="w-2 h-2 rounded-full bg-[#e8c840] shrink-0 mt-1" />}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.desc}</p>
              <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                <Clock className="w-3 h-3" />{format(n.time, "MMM d, h:mm a")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState } from "react";
import { useGetClasses } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PERIODS = [1,2,3,4,5,6,7,8];
const DAYS = ["MON","TUE","WED","THU","FRI","SAT"];

const SUBJECTS = ["Mathematics","Science","English","Regional Language","Social Studies","Physical Ed","Art","Computer","Environmental Science","Sanskrit"];
const TEACHERS = ["Fatima Malik","Aisha Ahmed","Abdullah Khan","Amina Siddiqui","Ahmad Qureshi","Sana Baig","Tariq Mahmood","Nadia Rahman"];

function makeCell(period: number, day: number) {
  const seed = period * 7 + day;
  const subject = SUBJECTS[seed % SUBJECTS.length];
  const teacher = TEACHERS[(seed + 3) % TEACHERS.length];
  return { subject, teacher };
}

export default function Schedule() {
  const { data: classes } = useGetClasses({ request: { headers: getAuthHeaders() } });
  const [view, setView] = useState<"class">("class");
  const [selectedClass, setSelectedClass] = useState("1");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Schedule</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage class timetables and teacher schedules</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Controls */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-100">
          <div className="flex rounded-lg border border-slate-200 overflow-hidden text-sm">
            <button className="px-4 py-1.5 bg-[#0d1b3e] text-white font-medium">Class View</button>
          </div>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger className="w-44 text-sm border-slate-200 rounded-lg">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {classes?.map(c => (
                <SelectItem key={c.id} value={c.id.toString()}>
                  {c.name} - {c.section}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Timetable */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase w-20">Period</th>
                {DAYS.map(d => (
                  <th key={d} className="px-3 py-3 text-center text-xs font-bold text-slate-500 uppercase">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERIODS.map(p => (
                <tr key={p} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 text-xs font-bold text-slate-500">{p}</td>
                  {DAYS.map((d, di) => {
                    const cell = makeCell(p, di);
                    return (
                      <td key={d} className="px-3 py-2">
                        {p <= 7 ? (
                          <div className="bg-slate-50 rounded-lg px-2.5 py-2 text-center border border-slate-100">
                            <p className="font-semibold text-slate-800 text-xs">{cell.subject}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">{cell.teacher}</p>
                          </div>
                        ) : (
                          <div className="h-12" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

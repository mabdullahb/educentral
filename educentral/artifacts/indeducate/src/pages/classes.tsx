import { useGetClasses } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { BookOpen, Users } from "lucide-react";

export default function Classes() {
  const { data: classes, isLoading } = useGetClasses({ request: { headers: getAuthHeaders() } });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Classes</h1>
        <p className="text-sm text-slate-400 mt-0.5">Manage classes and sections</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><div className="w-7 h-7 rounded-full border-2 border-[#e8c840] border-t-transparent animate-spin" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {classes?.map(c => (
            <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-4 hover:border-[#e8c840]/50 hover:shadow-sm transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#e8c840]/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-[#0d1b3e]" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">{c.name}</h3>
                  <p className="text-xs text-slate-400">Section {c.section}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
                <Users className="w-3.5 h-3.5" />
                <span>{c.classTeacher ? `Teacher: ${c.classTeacher}` : "No teacher assigned"}</span>
              </div>
            </div>
          ))}
          {(!classes || classes.length === 0) && (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-slate-400">
              <BookOpen className="w-12 h-12 mb-3 opacity-20" />
              <p>No classes found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

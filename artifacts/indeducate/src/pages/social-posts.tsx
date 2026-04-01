import { Megaphone, Plus, Heart, MessageCircle } from "lucide-react";
import { format, subDays } from "date-fns";

const POSTS = [
  {
    title: "Annual Sports Day — 5 April 2026",
    body: "We are pleased to announce our Annual Sports Day on 5th April 2026. All students are requested to participate. Parents are cordially invited.",
    date: subDays(new Date(), 1),
    likes: 42, comments: 8, type: "event"
  },
  {
    title: "Exam Schedule Released — Term 2",
    body: "The Term 2 examination schedule has been released. Students can download their admit cards from the school office. Exams begin 15th April.",
    date: subDays(new Date(), 3),
    likes: 28, comments: 5, type: "academic"
  },
  {
    title: "Holiday Notice — Holi",
    body: "School will remain closed on 14th March on account of Holi festival. We wish all students and staff a very Happy Holi!",
    date: subDays(new Date(), 12),
    likes: 67, comments: 14, type: "holiday"
  },
];

const typeColors: Record<string, string> = {
  event: "bg-blue-100 text-blue-700",
  academic: "bg-purple-100 text-purple-700",
  holiday: "bg-emerald-100 text-emerald-700",
};

export default function SocialPosts() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Social Posts</h1>
          <p className="text-sm text-slate-400 mt-0.5">Announcements and updates for parents and students</p>
        </div>
        <button className="flex items-center gap-2 bg-[#0d1b3e] text-white text-sm font-semibold px-4 py-2 rounded-xl hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> New Post
        </button>
      </div>

      <div className="space-y-3">
        {POSTS.map((p, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0d1b3e]/5 flex items-center justify-center shrink-0">
                <Megaphone className="w-5 h-5 text-[#0d1b3e]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${typeColors[p.type]}`}>{p.type}</span>
                  <span className="text-xs text-slate-400">{format(p.date, "d MMM yyyy")}</span>
                </div>
                <h3 className="font-bold text-slate-800 mb-1.5">{p.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{p.body}</p>
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-400">
                  <button className="flex items-center gap-1 hover:text-red-500 transition-colors">
                    <Heart className="w-3.5 h-3.5" /> {p.likes}
                  </button>
                  <button className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                    <MessageCircle className="w-3.5 h-3.5" /> {p.comments}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

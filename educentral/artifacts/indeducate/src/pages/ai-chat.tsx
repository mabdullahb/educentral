import { useState, useRef, useEffect } from "react";
import { useAiChat } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { motion } from "framer-motion";

type Message = { role: 'user' | 'ai', content: string };

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: 'Hello! I am your EduCentral AI Assistant. You can ask me questions about students, attendance, fees, results, and more.' }
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const chatMutation = useAiChat({ request: { headers: getAuthHeaders() } });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);

    try {
      const res = await chatMutation.mutateAsync({
        data: { message: userMsg, language: 'en' }
      });
      setMessages(prev => [...prev, { role: 'ai', content: res.reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I am having trouble connecting to the server right now." }]);
    }
  };

  const suggestions = [
    "Show me today's attendance summary.",
    "Which students have pending fees in Class 5?",
    "Generate report card structure for term 1.",
    "How many students are enrolled in Class 8?"
  ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] animate-in fade-in duration-500 flex flex-col">
      <div className="mb-4 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-3xl font-display font-bold text-brand-navy flex items-center gap-2">
            <Bot className="w-8 h-8 text-brand-orange" /> EduCentral AI
          </h1>
          <p className="text-slate-500 mt-1">Your intelligent school management assistant.</p>
        </div>
      </div>

      <Card className="flex-1 flex flex-col shadow-xl border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 chat-scrollbar"
        >
          {messages.map((m, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i} 
              className={`flex w-full ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] sm:max-w-[70%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center shadow-sm ${m.role === 'user' ? 'bg-brand-orange text-white' : 'bg-brand-navy text-white'}`}>
                  {m.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                </div>
                <div className={`px-5 py-3.5 shadow-sm text-sm sm:text-base leading-relaxed ${
                  m.role === 'user' 
                    ? 'bg-brand-navy text-white rounded-2xl rounded-tr-sm' 
                    : 'bg-white text-slate-800 rounded-2xl rounded-tl-sm border border-slate-100'
                }`}>
                  {m.content}
                </div>
              </div>
            </motion.div>
          ))}
          {chatMutation.isPending && (
            <div className="flex w-full justify-start">
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-brand-navy text-white shrink-0 flex items-center justify-center shadow-sm">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="px-5 py-4 bg-white rounded-2xl rounded-tl-sm border border-slate-100 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{animationDelay: '0.2s'}} />
                  <div className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{animationDelay: '0.4s'}} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-100">
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {suggestions.map(s => (
                <Badge 
                  key={s} 
                  variant="secondary" 
                  className="cursor-pointer hover:bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 rounded-full"
                  onClick={() => setInput(s)}
                >
                  {s}
                </Badge>
              ))}
            </div>
          )}
          <form onSubmit={handleSend} className="relative flex items-center">
            <Input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="Type your message..." 
              className="w-full pl-6 pr-16 h-14 rounded-full bg-slate-50 border-slate-200 focus:bg-white focus:ring-brand-orange/20 focus:border-brand-orange text-base shadow-sm" 
            />
            <Button 
              type="submit" 
              disabled={chatMutation.isPending || !input.trim()} 
              className="absolute right-1.5 w-11 h-11 rounded-full p-0 bg-brand-orange hover:bg-brand-orange/90 shadow-md shadow-brand-orange/20"
            >
              <Send className="w-5 h-5 ml-1" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}

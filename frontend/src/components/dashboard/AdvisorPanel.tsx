import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageSquare } from 'lucide-react';
import { api } from '../../services/api.js';

interface Message {
  role: 'advisor' | 'user';
  content: string;
}

export default function AdvisorPanel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'advisor',
      content: 'Greetings, Your Majesty. I have inspected our treasury vaults and compiled the ledger scrolls. Query me on our budgets, savings quests, or spending habits, and I shall provide counsel.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const response = await api.askAdvisor(userMsg);
      setMessages((prev) => [
        ...prev,
        { role: 'advisor', content: response.data.advice }
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'advisor',
          content: 'My apologies, Sovereign. The cosmic channels are disrupted. I cannot calculate your budget stars at this moment.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="tour-advisor" className="gold-border bg-[#14141d]/80 rounded-xl p-5 flex flex-col justify-between h-[360px] md:h-full flex-1">
      <div className="flex flex-col h-full justify-between">
        {/* Header */}
        <div className="flex justify-between items-center pb-3 border-b border-brand-slate/30 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-brand-gold animate-pulse" />
            <h3 className="text-sm font-bold text-brand-gold font-display uppercase tracking-wider">Royal Advisor</h3>
          </div>
          <span className="text-[9px] font-mono text-brand-ivory/50">Grand Chancellor Llama 3.1</span>
        </div>

        {/* Message logs */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3 mb-4 max-h-[220px]">
          {messages.map((msg, i) => {
            const isAdvisor = msg.role === 'advisor';
            return (
              <div
                key={i}
                className={`flex ${isAdvisor ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2 text-[11px] leading-relaxed transition-royal ${
                    isAdvisor
                      ? 'bg-brand-obsidian/60 text-brand-ivory gold-border border-l-brand-gold border-l-2'
                      : 'bg-brand-gold text-brand-obsidian font-medium font-mono'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-brand-obsidian/60 text-brand-ivory/70 gold-border rounded-xl px-3.5 py-2 text-[10px] font-mono flex items-center gap-2">
                <span className="h-2 w-2 rounded-full border border-brand-gold border-t-transparent animate-spin"></span>
                <span>Chancellor is consulting the ledger scrolls...</span>
              </div>
            </div>
          )}
          <div ref={scrollRef}></div>
        </div>

        {/* Form Input */}
        <form onSubmit={handleSend} className="flex gap-2">
          <div className="relative flex-1">
            <MessageSquare className="absolute left-3 top-2.5 h-4 w-4 text-brand-gold/60" />
            <input
              type="text"
              placeholder="Ask for budgeting advice..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full bg-brand-obsidian border border-brand-slate rounded-lg py-2.5 pl-10 pr-4 text-xs text-brand-ivory focus:outline-none focus:border-brand-gold font-mono"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="gold-border bg-brand-gold text-brand-obsidian hover:bg-brand-gold/90 transition-royal p-2.5 rounded-lg flex items-center justify-center disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

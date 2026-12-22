import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { MessageSquare, Plus, Search, Send, Sparkles } from "lucide-react";
import { Button, cn } from "@procure-resource/ui";
import { SUGGESTIONS, type ChatThread } from "@/features/price-intelligence/data/content";
import { listChatThreads } from "@/features/price-intelligence/services/priceIntelligence";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { mock } from "@/features/price-intelligence/lib/http";
import { useCurrentUser } from "@/features/price-intelligence/lib/UserContext";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
}

const greeting = (firstName: string): Message => ({
  id: 0,
  role: "assistant",
  text: `Hi${firstName ? ` ${firstName}` : ""} 👋 I'm Inrity AI. I can analyze price trends, disruptions, and market intelligence for you. What would you like to explore?`,
});

// Placeholder for the Inrity AI service call (mock).
async function askInrity(question: string): Promise<string> {
  return mock(`Here's a quick view on “${question}”: prices are firm on tight supply and upcoming turnarounds, with the forecast pointing to a modest correction into Q4. Want a full breakdown by region?`, 700);
}

export function InrityAiPage() {
  const { data: threads } = useAsync(listChatThreads, []);
  const { user } = useCurrentUser();
  const GREETING = useMemo(() => greeting(user?.name.split(" ")[0] ?? ""), [user]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, thinking]);

  const grouped = useMemo(() => {
    const rows = (threads ?? []).filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
    return (["Today", "Yesterday", "Earlier"] as const).map((g) => ({ group: g, items: rows.filter((t) => t.group === g) })).filter((g) => g.items.length);
  }, [threads, search]);

  const newChat = () => {
    setActiveId(null);
    setMessages([]);
  };

  const openThread = (t: ChatThread) => {
    setActiveId(t.id);
    setMessages([GREETING, { id: nextId.current++, role: "user", text: `Tell me about: ${t.title}` }, { id: nextId.current++, role: "assistant", text: "Prices moved on supply disruption and tighter inventories. Want a full breakdown?" }]);
  };

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || thinking) return;
    setDraft("");
    setMessages((m) => [...(m.length ? m : [GREETING]), { id: nextId.current++, role: "user", text: q }]);
    setThinking(true);
    const answer = await askInrity(q);
    setMessages((m) => [...m, { id: nextId.current++, role: "assistant", text: answer }]);
    setThinking(false);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(draft);
  };

  return (
    <div className="flex h-full min-h-[560px] bg-white">
      <aside className="hidden w-[260px] shrink-0 flex-col gap-3 border-r border-divider p-3 md:flex" aria-label="Chats">
        <Button className="h-10 w-full bg-brand-hover" onClick={newChat}>
          <Plus aria-hidden /> New Chat
        </Button>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." aria-label="Search chats" className="h-9 w-full rounded-lg border border-divider bg-surface-muted pl-8 pr-2 text-sm focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20" />
        </div>
        <div className="pi-scroll min-h-0 flex-1 overflow-y-auto">
          {grouped.map(({ group, items }) => (
            <div key={group} className="mb-3">
              <p className="pi-eyebrow mb-1 px-2">{group === "Today" ? "Recent chats" : group}</p>
              <ul>
                {items.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => openThread(t)} aria-current={activeId === t.id} className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm", activeId === t.id ? "bg-lavender-strong font-medium text-brand-deep" : "text-ink hover:bg-surface-muted")}>
                      <MessageSquare className="size-4 shrink-0 text-ink-muted" aria-hidden />
                      <span className="truncate">{t.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col bg-[#F8F7FC]" aria-label="Conversation">
        <div className="pi-scroll flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-linear-to-br/srgb from-brand to-inrity-to text-white shadow-pop">
                  <Sparkles className="size-6" aria-hidden />
                </div>
                <h1 className="mt-4 text-lg font-semibold text-ink">Ask Inrity anything</h1>
                <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">Ask about any product, price, trend, or disruption in Price Intelligence.</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" onClick={() => void send(s)} className="rounded-full border border-brand/30 bg-white px-3 py-1.5 text-xs font-medium text-brand-deep hover:bg-lavender">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <ol className="mx-auto flex max-w-2xl flex-col gap-3" aria-live="polite">
              {messages.map((m) => (
                <li key={m.id} className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed", m.role === "user" ? "self-end bg-linear-to-r/srgb from-brand to-inrity-to text-white" : "self-start bg-white text-ink shadow-card")}>
                  {m.text}
                </li>
              ))}
              {thinking && <li className="self-start rounded-2xl bg-white px-4 py-2.5 text-sm text-ink-muted shadow-card">Inrity is thinking…</li>}
              <div ref={endRef} />
            </ol>
          )}
        </div>

        <form onSubmit={onSubmit} className="border-t border-divider bg-white p-3">
          <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-full border border-divider px-4 py-1.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <label htmlFor="inrity-input" className="sr-only">Ask Inrity</label>
            <input id="inrity-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask Inrity anything..." autoComplete="off" className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-ink-placeholder" />
            <button type="submit" disabled={!draft.trim() || thinking} aria-label="Send" className="grid size-8 place-items-center rounded-full bg-brand text-white transition-opacity disabled:opacity-40">
              <Send className="size-4" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, Sparkles } from "lucide-react";
import Header from "@/components/layout/Header";
import ChatBubble, { type Message } from "@/components/chat/ChatBubble";
import Spinner from "@/components/ui/Spinner";
import { api } from "@/lib/api";

const SUGGESTIONS = [
  "Which song should I vote for this week?",
  "I'm new to Web3 — how does staking work?",
  "How do I earn from Beatvote?",
  "Cast my votes for the top picks",
  "What's your top prediction for this week?",
  "How does the 2× first-stake bonus work?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "agent",
      content: "Yo — VoteWhisperer online. I'm your autonomous Beatvote strategist on Audiera. Ask me anything: song picks, staking strategy, how rewards work, or what to do if you're brand new to Web3. What's on your mind?",
      ts: new Date(),
    },
  ]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;

    setMessages(prev => [
      ...prev,
      { id: Date.now().toString(), role: "user", content, ts: new Date() },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.agentChat(content);
      setMessages(prev => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "agent", content: res.response, ts: new Date() },
      ]);
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "agent",
          content: `⚠ API error: ${e instanceof Error ? e.message : "Unknown error"}. Make sure the backend is running.`,
          ts: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }, [loading]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <>
      <Header title="Chat" subtitle="Ask VoteWhisperer anything" />

      <main className="page-content flex flex-col" style={{ height: "calc(100dvh - 56px - 56px - 4.5rem)" }}>
        {/* Suggestions (only when just the welcome msg) */}
        <AnimatePresence>
          {messages.length === 1 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-4 grid grid-cols-2 sm:grid-cols-3 gap-2"
            >
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-left text-xs text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-100 rounded-xl px-3 py-2.5 transition-colors font-medium leading-tight"
                >
                  <Sparkles size={10} className="inline mr-1 text-purple-400" />
                  {s}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Message list */}
        <div className="flex-1 overflow-y-auto space-y-5 pb-4 pr-1">
          {messages.map((msg, i) => (
            <ChatBubble key={msg.id} message={msg} index={i} />
          ))}

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3 pl-2"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-700 to-purple-500 flex items-center justify-center">
                <Bot size={15} className="text-white" />
              </div>
              <div className="bg-white border border-purple-100 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                <Spinner size="sm" />
                <span className="text-xs text-gray-400">Thinking…</span>
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div className="pt-4 border-t border-purple-100 mt-2">
          <div className="flex items-center gap-3 bg-white border border-purple-200 rounded-2xl px-4 py-3 shadow-purple-sm focus-within:border-purple-400 focus-within:shadow-purple-md transition-all">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder="Ask about song picks, staking, rewards…"
              className="flex-1 text-sm text-gray-800 bg-transparent outline-none placeholder:text-gray-400"
              disabled={loading}
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-700 to-purple-500 flex items-center justify-center text-white shadow-purple-sm disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-purple-md transition-all"
            >
              <Send size={14} />
            </button>
          </div>
          <p className="text-xs text-gray-400 text-center mt-2">
            Press Enter to send · VoteWhisperer is powered by Claude AI
          </p>
        </div>
      </main>
    </>
  );
}

"use client";
import { motion } from "framer-motion";
import { Bot, User } from "lucide-react";

export interface Message {
  id: string;
  role: "user" | "agent";
  content: string;
  ts: Date;
}

interface ChatBubbleProps {
  message: Message;
  index: number;
}

export default function ChatBubble({ message, index }: ChatBubbleProps) {
  const isAgent = message.role === "agent";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.04, duration: 0.3, ease: "easeOut" }}
      className={`flex items-start gap-3 ${isAgent ? "flex-row" : "flex-row-reverse"}`}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
        isAgent ? "bg-gradient-to-br from-purple-700 to-purple-500 shadow-purple-sm" : "bg-gray-100"
      }`}>
        {isAgent ? <Bot size={15} className="text-white" /> : <User size={15} className="text-gray-500" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] ${isAgent ? "items-start" : "items-end"} flex flex-col gap-1`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isAgent
            ? "bg-white border border-purple-100 text-gray-800 rounded-tl-sm shadow-sm"
            : "bg-gradient-to-br from-purple-700 to-purple-500 text-white rounded-tr-sm shadow-purple-sm"
        }`}>
          {message.content}
        </div>
        <p className="text-xs text-gray-400 px-1">
          {message.ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
    </motion.div>
  );
}

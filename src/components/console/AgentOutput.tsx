"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, CheckCircle2, Loader2, AlertCircle } from "lucide-react";

interface Step {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
}

interface AgentOutputProps {
  output: string | null;
  steps?: Step[];
  running?: boolean;
  error?: string | null;
  action?: string | null;
}

const stepIcons = {
  pending: <div className="w-4 h-4 rounded-full border-2 border-gray-200" />,
  running: <Loader2 size={16} className="animate-spin text-purple-600" />,
  done:    <CheckCircle2 size={16} className="text-green-500" />,
  error:   <AlertCircle  size={16} className="text-red-400" />,
};

// Render plain text but turn any 0x... tx hashes into BscScan links
function OutputText({ text }: { text: string }) {
  // Match 0x followed by 60-66 hex chars (tx hash range)
  const TX_RE = /(0x[0-9a-fA-F]{60,66})/g;
  const parts = text.split(TX_RE);

  return (
    <>
      {parts.map((part, i) =>
        TX_RE.test(part) ? (
          <a
            key={i}
            href={`https://bscscan.com/tx/${part}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 underline underline-offset-2 hover:text-purple-300 break-all"
          >
            {part.slice(0, 10)}…{part.slice(-6)}
          </a>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default function AgentOutput({ output, steps, running, error, action }: AgentOutputProps) {
  return (
    <div className="bg-gray-950 rounded-2xl overflow-hidden border border-gray-800">
      {/* Terminal bar */}
      <div className="flex items-center gap-2 px-4 py-3 bg-gray-900 border-b border-gray-800">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <div className="flex items-center gap-2 ml-3">
          <Bot size={13} className="text-purple-400" />
          <span className="text-xs text-gray-400 font-mono">VoteWhisperer Agent</span>
        </div>
        {running && (
          <div className="ml-auto flex items-center gap-1.5 text-xs text-purple-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            running
          </div>
        )}
      </div>

      {/* Steps tracker */}
      {steps && steps.length > 0 && (
        <div className="px-5 py-4 border-b border-gray-800 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center gap-2">
              {stepIcons[step.status]}
              <span className={`text-xs font-mono ${
                step.status === "done"    ? "text-green-400" :
                step.status === "running" ? "text-purple-300" :
                step.status === "error"   ? "text-red-400"   :
                "text-gray-600"
              }`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Output */}
      <div className="p-6 min-h-[200px] font-mono text-sm leading-relaxed">
        <AnimatePresence mode="wait">
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-red-400"
            >
              ✗ {error}
            </motion.div>
          ) : output ? (
            <motion.div
              key="output"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-200 whitespace-pre-wrap"
            >
              <span className="text-purple-400 select-none">$ </span>
              <OutputText text={output} />
              {running && <span className="inline-block w-2 h-4 bg-purple-400 ml-1 animate-pulse" />}
            </motion.div>
          ) : running ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col gap-2 text-gray-500"
            >
              <div className="flex items-center gap-3">
                <Loader2 size={16} className="animate-spin text-purple-500 shrink-0" />
                <span>
                  {action === "loop"
                    ? "Agent is running the weekly cycle… (2–3 min)"
                    : "Waiting for agent response…"}
                </span>
              </div>
              {action === "loop" && (
                <p className="text-xs text-gray-600 pl-7 font-mono">
                  CREATE → ANALYZE → STAKE → VOTE → EARN → ONBOARD
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-600"
            >
              <span className="text-purple-500 select-none">$ </span>
              <span className="opacity-50">Click an action above to run the agent…</span>
              <span className="inline-block w-2 h-4 bg-gray-700 ml-1 animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

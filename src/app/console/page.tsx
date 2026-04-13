"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Zap, TrendingUp, Vote, Trophy, RotateCcw, Play, Send, UserPlus
} from "lucide-react";
import Header from "@/components/layout/Header";
import AgentOutput from "@/components/console/AgentOutput";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { api } from "@/lib/api";

type Step = { id: string; label: string; status: "pending" | "running" | "done" | "error" };

const LOOP_STEPS: Step[] = [
  { id: "create",  label: "CREATE",  status: "pending" },
  { id: "analyze", label: "ANALYZE", status: "pending" },
  { id: "stake",   label: "STAKE",   status: "pending" },
  { id: "vote",    label: "VOTE",    status: "pending" },
  { id: "earn",    label: "EARN",    status: "pending" },
  { id: "onboard", label: "ONBOARD", status: "pending" },
];

const ACTIONS = [
  {
    id: "analyze",
    label: "Analyze Beatvote",
    icon: <TrendingUp size={15} />,
    description: "Fetch Audiera songs, score + rank with AI signals",
    call: () => api.agentAnalyze(),
    steps: [
      { id: "fetch",  label: "FETCH",   status: "pending" as const },
      { id: "score",  label: "SCORE",   status: "pending" as const },
      { id: "rank",   label: "RANK",    status: "pending" as const },
    ],
  },
  {
    id: "vote",
    label: "Auto Vote",
    icon: <Vote size={15} />,
    description: "Analyze Beatvote songs → stake BEAT → cast on-chain votes",
    call: () => api.agentVote(true),
    steps: [
      { id: "analyze", label: "ANALYZE", status: "pending" as const },
      { id: "stake",   label: "STAKE",   status: "pending" as const },
      { id: "vote",    label: "VOTE",    status: "pending" as const },
      { id: "confirm", label: "CONFIRM", status: "pending" as const },
    ],
  },
  {
    id: "earn",
    label: "Claim Rewards",
    icon: <Trophy size={15} />,
    description: "Claim from 5,000 BEAT weekly pool → restake 80% to compound",
    call: () => api.agentEarn(),
    steps: [
      { id: "claim",   label: "CLAIM",   status: "pending" as const },
      { id: "restake", label: "RESTAKE", status: "pending" as const },
      { id: "confirm", label: "CONFIRM", status: "pending" as const },
    ],
  },
  {
    id: "onboard",
    label: "Onboard a User",
    icon: <UserPlus size={15} />,
    description: "Walk a Web2 newcomer through staking, veBEAT & Beatvote in plain language",
    call: () => api.agentOnboard("complete_beginner"),
    steps: [
      { id: "explain", label: "EXPLAIN", status: "pending" as const },
      { id: "guide",   label: "GUIDE",   status: "pending" as const },
    ],
  },
];

export default function ConsolePage() {
  const [output,    setOutput]    = useState<string | null>(null);
  const [steps,     setSteps]     = useState<Step[]>([]);
  const [running,   setRunning]   = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [active,    setActive]    = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");

  const runAction = async (action: typeof ACTIONS[0]) => {
    setActive(action.id);
    setRunning(true);
    setError(null);
    setOutput(null);
    setSteps(action.steps.map(s => ({ ...s, status: "running" })));

    try {
      const res = await action.call();
      setSteps(action.steps.map(s => ({ ...s, status: "done" })));
      setOutput(res.response);
    } catch (e) {
      setSteps(action.steps.map(s => ({ ...s, status: "error" })));
      setError(e instanceof Error ? e.message : "Agent error");
    } finally {
      setRunning(false);
    }
  };

  const runLoop = async () => {
    setActive("loop");
    setRunning(true);
    setError(null);
    setOutput(null);
    setSteps(LOOP_STEPS.map(s => ({ ...s, status: "pending" })));

    const stepDelay = 5000;
    let i = 0;
    const interval = setInterval(() => {
      if (i < LOOP_STEPS.length) {
        const idx = i;
        setSteps(prev => prev.map((s, j) =>
          j === idx ? { ...s, status: "running" } :
          j < idx   ? { ...s, status: "done" }    :
          s
        ));
        i++;
      } else {
        clearInterval(interval);
      }
    }, stepDelay);

    try {
      const res = await api.agentLoop();
      clearInterval(interval);
      setSteps(LOOP_STEPS.map(s => ({ ...s, status: "done" })));
      setOutput(res.response);
    } catch (e) {
      clearInterval(interval);
      setError(e instanceof Error ? e.message : "Loop failed");
      setSteps(prev => prev.map(s =>
        s.status === "running" ? { ...s, status: "error" } : s
      ));
    } finally {
      setRunning(false);
    }
  };

  const sendChat = () => {
    if (!chatInput.trim() || running) return;
    const msg = chatInput.trim();
    setActive("chat");
    setRunning(true);
    setError(null);
    setOutput(null);
    setSteps([]);
    setChatInput("");
    api.agentChat(msg)
      .then(res => setOutput(res.response))
      .catch(err => setError(err instanceof Error ? err.message : "Chat error"))
      .finally(() => setRunning(false));
  };

  const reset = () => {
    setOutput(null);
    setError(null);
    setSteps([]);
    setActive(null);
  };

  return (
    <>
      <Header title="Agent Console" subtitle="Autonomous on-chain actions — Audiera Beatvote" />

      <main className="page-content space-y-6">
        {/* Full Loop CTA */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-700 to-purple-500 rounded-2xl p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap size={18} />
              <span className="font-bold text-base">Full Weekly Loop</span>
              <Badge variant="outline" className="border-white/30 text-white text-xs">Audiera Contest</Badge>
            </div>
            <p className="text-purple-200 text-sm">
              CREATE → ANALYZE → STAKE → VOTE → EARN → ONBOARD
            </p>
          </div>
          <Button
            variant="secondary"
            size="lg"
            loading={running && active === "loop"}
            icon={<Play size={16} />}
            onClick={runLoop}
            disabled={running}
          >
            Run Full Loop
          </Button>
        </motion.div>

        {/* Quick actions — 2×2 grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACTIONS.map((action, i) => (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <Card hover padding="md" className={`h-full flex flex-col ${active === action.id && running ? "border-purple-400 shadow-purple-sm" : ""}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                    {action.icon}
                  </div>
                  {active === action.id && running && (
                    <Badge variant="purple" dot>Running</Badge>
                  )}
                </div>
                <p className="font-bold text-gray-900 text-sm">{action.label}</p>
                <p className="text-xs text-gray-400 mt-1 mb-4 flex-1">{action.description}</p>
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  loading={running && active === action.id}
                  disabled={running}
                  onClick={() => runAction(action)}
                >
                  Run
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Terminal output */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-gray-800 text-sm">Agent Output</p>
            {(output || error) && (
              <Button variant="ghost" size="sm" icon={<RotateCcw size={12} />} onClick={reset}>
                Clear
              </Button>
            )}
          </div>
          <AgentOutput output={output} steps={steps} running={running} error={error} action={active} />
        </div>

        {/* Inline chat */}
        <div className="flex items-center gap-3 bg-white border border-purple-200 rounded-2xl px-4 py-3 shadow-purple-sm focus-within:border-purple-400 transition-all">
          <input
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); } }}
            placeholder="Ask the agent anything… (Enter to send)"
            disabled={running}
            className="flex-1 text-sm text-gray-800 bg-transparent outline-none placeholder:text-gray-400 disabled:opacity-50"
          />
          <button
            disabled={!chatInput.trim() || running}
            onClick={sendChat}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-700 to-purple-500 flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-purple-sm transition-all shrink-0"
          >
            <Send size={14} />
          </button>
        </div>
      </main>
    </>
  );
}

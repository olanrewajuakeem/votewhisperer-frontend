"use client";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Vote, Coins, Trophy, Clock } from "lucide-react";
import Header from "@/components/layout/Header";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { api, type AgentState } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { usePolling } from "@/hooks/usePolling";

function StatRow({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between py-4 border-b border-purple-50 last:border-0"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
          {icon}
        </div>
        <span className="text-sm text-gray-600 font-medium">{label}</span>
      </div>
      <span className="font-bold text-gray-900">{value}</span>
    </motion.div>
  );
}

export default function HistoryPage() {
  const [state,   setState]   = useState<AgentState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.state();
      setState(res);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load state");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  usePolling(load, 30_000);

  const fmt = (ts?: string) =>
    ts ? new Date(ts).toLocaleString() : "—";

  return (
    <>
      <Header title="History" subtitle="Agent activity & on-chain state" />

      <main className="page-content space-y-6 max-w-2xl">
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" icon={<RefreshCw size={13} />} onClick={load}>
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <Card className="border-red-200 bg-red-50">
            <p className="text-red-600 text-sm">{error}</p>
          </Card>
        ) : state ? (
          <>
            <Card>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">On-chain Stats</p>
              <StatRow label="Total BEAT Staked"    value={`${formatNumber(state.total_staked)} BEAT`}            icon={<Coins size={14} />} />
              <StatRow label="Total Rewards Claimed" value={`${formatNumber(state.total_rewards_claimed)} BEAT`}  icon={<Trophy size={14} />} />
              <StatRow label="Votes This Week"       value={state.votes_this_week_count}                          icon={<Vote size={14} />} />
            </Card>

            <Card>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Timestamps</p>
              <StatRow label="Last Vote"  value={fmt(state.last_vote_time)}  icon={<Clock size={14} />} />
              <StatRow label="Last Claim" value={fmt(state.last_claim_time)} icon={<Clock size={14} />} />
            </Card>
          </>
        ) : null}
      </main>
    </>
  );
}

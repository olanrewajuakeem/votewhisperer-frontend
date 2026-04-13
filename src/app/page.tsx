"use client";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Coins, TrendingUp, Vote, Trophy, Wallet, RefreshCw, Zap, ArrowRight,
  Users, Flame, Music2, Star, ArrowUpRight, ExternalLink, CheckCircle2, X
} from "lucide-react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import StatCard from "@/components/dashboard/StatCard";
import WalletPanel from "@/components/dashboard/WalletPanel";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { api, type StatusResponse, type ChainStatsResponse, type LeaderboardResponse } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { usePolling } from "@/hooks/usePolling";

export default function Dashboard() {
  const [data,         setData]         = useState<StatusResponse | null>(null);
  const [chainStats,   setChainStats]   = useState<ChainStatsResponse | null>(null);
  const [leaderboard,  setLeaderboard]  = useState<LeaderboardResponse | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState<string | null>(null);
  const [connectOpen,  setConnectOpen]  = useState(false);
  const [walletAddr,   setWalletAddr]   = useState("");
  const [connecting,   setConnecting]   = useState(false);
  const [connectMsg,   setConnectMsg]   = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const [status, chain, board] = await Promise.allSettled([
        api.status(),
        api.chainStats(),
        api.leaderboard(),
      ]);
      if (status.status === "fulfilled") { setData(status.value); setError(null); }
      else setError(status.reason instanceof Error ? status.reason.message : "Failed to connect to API");
      if (chain.status === "fulfilled") setChainStats(chain.value);
      if (board.status === "fulfilled") setLeaderboard(board.value);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  usePolling(load, 30_000);

  const doConnect = async () => {
    if (!walletAddr.trim()) return;
    setConnecting(true);
    setConnectMsg(null);
    try {
      const res = await api.connect(walletAddr.trim());
      if (res.error) {
        setConnectMsg({ ok: false, text: res.error });
      } else {
        setConnectMsg({ ok: true, text: res.message ?? "Wallet connected!" });
        setWalletAddr("");
        setTimeout(() => { setConnectOpen(false); setConnectMsg(null); }, 1500);
        load();
      }
    } catch (e) {
      setConnectMsg({ ok: false, text: e instanceof Error ? e.message : "Connection failed" });
    } finally {
      setConnecting(false);
    }
  };

  const isLive = data?.mode !== "mock";

  return (
    <>
      <Header title="Dashboard" subtitle="VoteWhisperer — agent overview" />

      <main className="page-content space-y-8">
        {/* Hero + Wallet row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Hero banner */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative bg-gradient-to-r from-purple-700 via-purple-600 to-purple-400 rounded-2xl p-6 overflow-hidden text-white flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Badge variant="outline" className="border-white/30 text-white text-xs">
                  Audiera Contest 2026
                </Badge>
                <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  isLive ? "bg-green-400/20 text-green-200 border border-green-400/30" : "bg-yellow-400/20 text-yellow-200 border border-yellow-400/30"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-green-400 animate-pulse" : "bg-yellow-400"}`} />
                  Agent: {isLive ? "Live" : "Mock"}
                </div>
              </div>
              <h2 className="text-xl font-bold leading-tight">
                Create → Participate → Earn
              </h2>
              <p className="text-purple-200 mt-2 text-xs max-w-sm leading-relaxed">
                VoteWhisperer analyzes the Audiera charts, stakes $BEAT, votes on the best tracks, and earns from the weekly reward pool. Autonomous. On-chain. Every week.
              </p>
            </div>
            <div className="relative z-10 flex gap-2 mt-4 flex-wrap">
              <Link href="/console">
                <Button variant="secondary" size="sm" icon={<ArrowRight size={13} />}>
                  Run Agent Loop
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Wallet panel */}
          {data ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="relative"
            >
              <WalletPanel
                wallet={data.wallet}
                onConnect={() => { setConnectOpen(true); setConnectMsg(null); }}
                onDisconnect={() => { setConnectOpen(true); setConnectMsg(null); }}
              />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-gradient-to-br from-purple-700 via-purple-600 to-purple-500 rounded-2xl p-6 text-white flex items-center justify-center"
            >
              <div className="text-center">
                <Wallet size={28} className="text-white/50 mx-auto mb-3" />
                <p className="text-sm text-purple-200">No wallet connected</p>
                <button
                  onClick={() => { setConnectOpen(true); setConnectMsg(null); }}
                  className="mt-3 px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-sm font-semibold transition-colors"
                >
                  Connect Wallet
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Loading / error */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Spinner size="lg" />
          </div>
        )}

        {error && (
          <Card className="border-red-200 bg-red-50">
            <div className="flex items-center gap-3 text-red-600">
              <span className="text-lg">⚠</span>
              <div>
                <p className="font-semibold">Cannot reach API</p>
                <p className="text-sm text-red-500 mt-0.5">{error}</p>
                <p className="text-xs text-red-400 mt-1">Make sure the FastAPI server is running: <code>python -m uvicorn api.main:app --reload --host 0.0.0.0 --port 8000</code></p>
              </div>
              <Button variant="ghost" size="sm" onClick={load} icon={<RefreshCw size={13} />} className="ml-auto text-red-600 hover:bg-red-100">
                Retry
              </Button>
            </div>
          </Card>
        )}

        {data && (
          <>
            {/* Last action banner */}
            {data.last_action && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl px-5 py-3"
              >
                <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-gray-700 font-medium">Last action: </span>
                  <span className="text-sm text-gray-600">{data.last_action.description}</span>
                  {data.last_action.timestamp && (
                    <span className="text-xs text-gray-400 ml-2">
                      {new Date(data.last_action.timestamp).toLocaleTimeString()}
                    </span>
                  )}
                </div>
                {data.last_action.tx_hash && (
                  <a
                    href={`https://bscscan.com/tx/${data.last_action.tx_hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-purple-600 font-semibold hover:underline flex items-center gap-1 shrink-0"
                  >
                    View tx <ExternalLink size={11} />
                  </a>
                )}
              </motion.div>
            )}

            {/* Stat grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="BEAT Balance"
                value={formatNumber(data.wallet.beat_balance)}
                sub="Available to stake"
                icon={<Coins size={20} />}
                color="purple"
                delay={0}
              />
              <StatCard
                label="veBEAT Power"
                value={formatNumber(data.wallet.vebeat_balance)}
                sub="Voting weight"
                icon={<TrendingUp size={20} />}
                color="blue"
                delay={0.07}
              />
              <StatCard
                label="Votes This Week"
                value={data.state.votes_this_week_count}
                sub="On-chain casts"
                icon={<Vote size={20} />}
                color="green"
                delay={0.14}
              />
              <StatCard
                label="Rewards Claimed"
                value={formatNumber(data.state.total_rewards_claimed)}
                sub="Total BEAT earned"
                icon={<Trophy size={20} />}
                color="yellow"
                delay={0.21}
              />
            </div>

            {/* Contracts + quick actions row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <Card>
                  <div className="flex items-center gap-2 mb-4">
                    <Wallet size={15} className="text-purple-600" />
                    <p className="font-semibold text-gray-800 text-sm">Contracts</p>
                  </div>
                  <div className="space-y-3">
                    {Object.entries(data.contracts).map(([k, v]) => {
                      const bscUrl = data.bscscan?.[k as keyof typeof data.bscscan];
                      return (
                        <div key={k} className="flex items-center justify-between gap-2">
                          <span className="text-xs text-gray-500 capitalize">{k.replace(/_/g, " ")}</span>
                          {bscUrl ? (
                            <a
                              href={bscUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded-lg hover:underline flex items-center gap-1"
                            >
                              {v.slice(0, 6)}…{v.slice(-4)} <ExternalLink size={9} />
                            </a>
                          ) : (
                            <span className="text-xs font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded-lg">
                              {v.slice(0, 6)}…{v.slice(-4)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {/* BscScan quick links */}
                  {data.bscscan && (
                    <div className="mt-4 pt-3 border-t border-purple-50 flex flex-wrap gap-2">
                      {data.bscscan.voting_contract && (
                        <a href={data.bscscan.voting_contract} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-purple-600 hover:underline flex items-center gap-1">
                          <ExternalLink size={10} /> Voting Contract
                        </a>
                      )}
                      {data.bscscan.beat_token && (
                        <a href={data.bscscan.beat_token} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-purple-600 hover:underline flex items-center gap-1">
                          <ExternalLink size={10} /> $BEAT Token
                        </a>
                      )}
                    </div>
                  )}
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-white">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Quick Actions</p>
                  <div className="space-y-2">
                    {[
                      { href: "/board",   label: "View Beatvote Board",  icon: <TrendingUp size={13} /> },
                      { href: "/console", label: "Run Full Agent Loop",  icon: <Zap size={13} /> },
                      { href: "/create",  label: "Generate Music Track", icon: <Music2 size={13} /> },
                    ].map(({ href, label, icon }) => (
                      <Link key={href} href={href}>
                        <motion.div
                          whileHover={{ x: 3 }}
                          className="flex items-center gap-2 text-sm text-purple-700 hover:text-purple-900 font-medium py-1.5 cursor-pointer"
                        >
                          {icon}
                          {label}
                          <ArrowRight size={11} className="ml-auto opacity-50" />
                        </motion.div>
                      </Link>
                    ))}
                  </div>
                </Card>
              </div>
            </div>

            {/* Chain stats */}
            {chainStats && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Platform Stats</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {[
                    { label: "Total Users",        value: formatNumber(chainStats.totalUsers),          icon: <Users size={14} /> },
                    { label: "Active Last Week",   value: formatNumber(chainStats.lastWeekActiveUsers), icon: <Users size={14} /> },
                    { label: "NFT Supply",         value: formatNumber(chainStats.nftTotalSupply),      icon: <Music2 size={14} /> },
                    { label: "BEAT Burned (week)", value: formatNumber(chainStats.lastWeekBurnedBeat),  icon: <Flame size={14} /> },
                    { label: "Total BEAT Burned",  value: formatNumber(chainStats.totalBurnedBeat),     icon: <Flame size={14} /> },
                  ].map(({ label, value, icon }) => (
                    <div key={label} className="bg-white rounded-2xl border border-purple-100 px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-1.5 text-purple-500 mb-1">{icon}<span className="text-xs">{label}</span></div>
                      <p className="font-bold text-gray-900 text-sm">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Leaderboard */}
            {leaderboard && (
              <Card>
                <p className="font-semibold text-gray-800 mb-4">Top Songs on Audiera</p>
                {leaderboard.top_played?.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    {leaderboard.top_played.map((song, i) => (
                      <a
                        key={song.id}
                        href={song.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-3 p-3 rounded-xl border border-purple-100 hover:border-purple-300 hover:bg-purple-50 transition-all"
                      >
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-700 to-purple-400 flex items-center justify-center shrink-0 text-white text-xs font-bold">
                          {i + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 text-sm truncate">{song.title}</p>
                          <p className="text-xs text-gray-400">{formatNumber(song.plays)} plays · {formatNumber(song.likes)} likes</p>
                        </div>
                        <ArrowUpRight size={13} className="text-purple-400 shrink-0 mt-0.5" />
                      </a>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {leaderboard.community_favorite && (
                    <a href={leaderboard.community_favorite.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 border border-purple-200 hover:border-purple-400 transition-all">
                      <Star size={15} className="text-purple-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-purple-600 font-semibold">Community Favorite</p>
                        <p className="font-bold text-gray-900 text-sm truncate">{leaderboard.community_favorite.title}</p>
                      </div>
                      <ArrowUpRight size={13} className="text-purple-400 ml-auto shrink-0" />
                    </a>
                  )}
                  {leaderboard.rising_track && (
                    <a href={leaderboard.rising_track.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 border border-purple-200 hover:border-purple-400 transition-all">
                      <TrendingUp size={15} className="text-purple-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-purple-600 font-semibold">Rising Track</p>
                        <p className="font-bold text-gray-900 text-sm truncate">{leaderboard.rising_track.title}</p>
                      </div>
                      <ArrowUpRight size={13} className="text-purple-400 ml-auto shrink-0" />
                    </a>
                  )}
                </div>
              </Card>
            )}

            {/* Agent history */}
            <Card>
              <div className="flex items-center justify-between mb-5">
                <p className="font-semibold text-gray-800">Agent History</p>
                <Badge variant={isLive ? "green" : "yellow"} dot>
                  {isLive ? "Live Mode" : "Mock Mode"}
                </Badge>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {[
                  { label: "Total Staked",    value: `${formatNumber(data.state.total_staked)} BEAT` },
                  { label: "Rewards Claimed", value: `${formatNumber(data.state.total_rewards_claimed)} BEAT` },
                  { label: "Votes This Week", value: data.state.votes_this_week_count },
                  { label: "Last Vote",       value: data.state.last_vote_time ? new Date(data.state.last_vote_time).toLocaleDateString() : "—" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
                    <p className="text-lg font-bold text-gray-900 mt-1">{value}</p>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}
      </main>

      {/* Connect Wallet modal */}
      {connectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Wallet size={15} className="text-purple-600" />
                </div>
                <p className="font-bold text-gray-900">Connect Wallet</p>
              </div>
              <button onClick={() => setConnectOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-gray-500 mb-4">
              Enter your BNB Chain wallet address. The agent will read your real $BEAT and veBEAT balances.
            </p>

            <input
              value={walletAddr}
              onChange={e => setWalletAddr(e.target.value)}
              placeholder="0x..."
              className="w-full rounded-xl border border-purple-200 px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 font-mono transition-all"
            />

            {connectMsg && (
              <p className={`text-xs mt-2 ${connectMsg.ok ? "text-green-600" : "text-red-500"}`}>
                {connectMsg.ok ? "✓" : "✗"} {connectMsg.text}
              </p>
            )}

            <div className="flex gap-3 mt-4">
              <Button variant="secondary" size="md" className="flex-1" onClick={() => setConnectOpen(false)}>Cancel</Button>
              <Button
                variant="primary"
                size="md"
                className="flex-1"
                loading={connecting}
                disabled={!walletAddr.trim()}
                onClick={doConnect}
              >
                Connect
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

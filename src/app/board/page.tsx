"use client";
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, BarChart3, Zap, Info, Star, TrendingUp } from "lucide-react";
import Header from "@/components/layout/Header";
import SongCard from "@/components/board/SongCard";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { api, type LeaderboardResponse, type AnalyzeResponse } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { usePolling } from "@/hooks/usePolling";

export default function BoardPage() {
  const [board,     setBoard]     = useState<LeaderboardResponse | null>(null);
  const [analysis,  setAnalysis]  = useState<AnalyzeResponse | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  const loadBoard = useCallback(async () => {
    try {
      const res = await api.leaderboard();
      setBoard(res);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "API error");
    } finally {
      setLoading(false);
    }
  }, []);

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await api.analyze();
      setAnalysis(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => { loadBoard(); }, [loadBoard]);
  usePolling(loadBoard, 60_000);

  const totalPlays = board?.top_played?.reduce((a, s) => a + s.plays, 0) ?? 0;

  // Map pick data by song title for fast lookup
  const pickMap = Object.fromEntries(
    (analysis?.top_picks ?? []).map((p) => [p.name.toLowerCase(), p])
  );

  return (
    <>
      <Header title="Beatvote Board" subtitle="Live Audiera rankings + AI predictions" />

      <main className="page-content space-y-6">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BarChart3 size={20} className="text-purple-600" />
            <div>
              <p className="font-bold text-gray-900">Top Songs on Audiera</p>
              {board && (
                <p className="text-xs text-gray-400">
                  {board.top_played?.length ?? 0} tracks · updated {new Date(board.fetched_at).toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" icon={<RefreshCw size={13} />} onClick={loadBoard}>
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={analyzing}
              icon={<Zap size={13} />}
              onClick={runAnalysis}
            >
              Run AI Analysis
            </Button>
          </div>
        </div>

        {/* Highlighted tracks */}
        {board && (board.community_favorite || board.rising_track) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {board.community_favorite && (
              <a href={board.community_favorite.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-2xl bg-purple-50 border border-purple-200 hover:border-purple-400 transition-all">
                <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                  <Star size={16} className="text-purple-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-purple-600 font-semibold uppercase tracking-wide">Community Favorite</p>
                  <p className="font-bold text-gray-900 text-sm truncate">{board.community_favorite.title}</p>
                  <p className="text-xs text-gray-400">{formatNumber(board.community_favorite.plays)} plays · {formatNumber(board.community_favorite.likes)} likes</p>
                </div>
              </a>
            )}
            {board.rising_track && (
              <a href={board.rising_track.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-2xl bg-purple-50 border border-purple-200 hover:border-purple-400 transition-all">
                <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                  <TrendingUp size={16} className="text-purple-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-purple-600 font-semibold uppercase tracking-wide">Rising Track</p>
                  <p className="font-bold text-gray-900 text-sm truncate">{board.rising_track.title}</p>
                  <p className="text-xs text-gray-400">+{formatNumber(board.rising_track.playsGrowth)} plays growth</p>
                </div>
              </a>
            )}
          </div>
        )}

        {/* AI Recommendation banner */}
        <AnimatePresence>
          {analysis?.recommendation && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-gradient-to-r from-purple-50 to-white border border-purple-200 rounded-2xl p-5 flex gap-3"
            >
              <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center shrink-0 mt-0.5">
                <Zap size={15} className="text-purple-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-1">Agent Recommendation</p>
                <p className="text-sm text-gray-700 leading-relaxed">{analysis.recommendation}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top picks summary row */}
        {analysis && analysis.top_picks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {analysis.top_picks.slice(0, 3).map((pick) => (
              <motion.div
                key={pick.rank}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: pick.rank * 0.08 }}
                className="bg-white border border-purple-200 rounded-2xl p-4 shadow-purple-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="purple">#{pick.rank} Pick</Badge>
                  <span className="text-xs font-mono text-gray-500">{(pick.suggested_vote_weight * 100).toFixed(0)}% weight</span>
                </div>
                <p className="font-bold text-gray-900 text-sm">{pick.name}</p>
                <div className="mt-2 h-1.5 bg-purple-50 rounded-full">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pick.score * 100}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full bg-gradient-to-r from-purple-700 to-purple-400 rounded-full"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">{(pick.score * 100).toFixed(0)}% confidence</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Song list */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <Card className="border-red-200 bg-red-50">
            <p className="text-red-600 text-sm font-medium">{error}</p>
          </Card>
        ) : board && (board.top_played?.length ?? 0) === 0 ? (
          <Card className="text-center py-16">
            <Info size={32} className="text-purple-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No songs found</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {(board?.top_played ?? []).map((song, i) => {
              const pick = pickMap[song.title.toLowerCase()];
              return (
                <SongCard
                  key={song.id}
                  song={song}
                  rank={i + 1}
                  totalPlays={totalPlays}
                  pick={pick}
                  index={i}
                />
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
